# =============================================================================
# FairTradeWorker Model Training Agent
# =============================================================================
# This agent handles the ML side: collecting training data, fine-tuning,
# and testing new model configurations. Runs alongside the improvement agent.
# =============================================================================

import os
import json
import logging
from datetime import datetime
from typing import Optional
from pathlib import Path

try:
    from smolagents import CodeAgent, tool, InferenceClientModel
except ImportError:
    print("ERROR: smolagents not installed. Run: pip install smolagents")
    exit(1)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('training_agent.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# =============================================================================
# TRAINING DATA COLLECTION TOOLS
# =============================================================================

@tool
def collect_training_examples(category: str, min_examples: int = 10) -> str:
    """
    Collects completed jobs where we know the actual outcome.
    Formats them as training examples for fine-tuning.
    
    Args:
        category: Job category to collect examples for
        min_examples: Minimum number of examples needed
    
    Returns:
        Status of collection and path to training file.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        # Get jobs with actual costs (these are our ground truth)
        response = supabase.table("jobs")\
            .select("id, scope, estimated_cost, actual_cost, service_category, video_url, description")\
            .eq("status", "completed")\
            .eq("service_category", category)\
            .not_.is_("actual_cost", "null")\
            .limit(100)\
            .execute()
        
        if not response.data or len(response.data) < min_examples:
            return f"Only {len(response.data) if response.data else 0} examples found for {category}. Need {min_examples}."
        
        # Format for training
        training_data = []
        for job in response.data:
            # Parse scope
            scope = job.get("scope", {})
            if isinstance(scope, str):
                try:
                    scope = json.loads(scope)
                except:
                    scope = {}
            
            # Create input (what the model sees)
            input_text = f"""Category: {category}
Description: {job.get('description', 'N/A')}
Video URL: {job.get('video_url', 'N/A')}
"""
            
            # Get estimated cost
            estimated_cost = job.get("estimated_cost", {})
            if isinstance(estimated_cost, dict):
                estimated_mid = (estimated_cost.get("min", 0) + estimated_cost.get("max", 0)) / 2
            else:
                estimated_mid = estimated_cost or 0
            
            # Create a "corrected" version that matches actual cost
            actual = float(job.get("actual_cost", 0))
            
            # Format for scope aggregation training (input/output format)
            # Input: What the AI sees (transcription + frame analyses)
            # Output: The correct scope structure
            
            corrected_scope = scope.copy() if scope else {}
            corrected_scope["actual_total"] = actual
            corrected_scope["estimated_total"] = estimated_mid
            corrected_scope["training_note"] = "Adjusted to match actual job cost"
            corrected_scope["error_percentage"] = ((estimated_mid - actual) / actual * 100) if actual > 0 else 0
            
            # Format for scope aggregation training
            # This matches the format expected by the aggregation prompt
            training_input = f"""Category: {category}
Description: {job.get('description', 'N/A')}
Video URL: {job.get('video_url', 'N/A')}"""
            
            # Output should be the corrected scope in the exact JSON format
            training_output = {
                "summary": corrected_scope.get("summary", scope.get("summary", "Job scope")),
                "tasks": corrected_scope.get("tasks", scope.get("tasks", [])),
                "labor": corrected_scope.get("labor", scope.get("labor", {
                    "estimated_hours": 0,
                    "hourly_rate_range": {"low": 45, "high": 75}
                })),
                "materials_total": corrected_scope.get("materials_total", scope.get("materials_total", 0)),
                "labor_total_range": corrected_scope.get("labor_total_range", scope.get("labor_total_range", {"low": 0, "high": 0})),
                "total_estimate_range": {
                    "low": actual * 0.9,  # Adjusted to actual with 10% buffer
                    "high": actual * 1.1
                },
                "notes": corrected_scope.get("notes", scope.get("notes", [])),
                "service_tags": corrected_scope.get("service_tags", scope.get("service_tags", [category.lower()]))
            }
            
            training_data.append({
                "input": training_input,
                "output": json.dumps(training_output),
                "category": category,
                "actual_cost": actual,
                "estimated_cost": estimated_mid,
                "job_id": job.get("id")
            })
        
        # Save to file
        safe_category = category.replace('/', '_').replace(' ', '_').replace('&', 'and')
        filename = f"training_data_{safe_category}_{datetime.now().strftime('%Y%m%d')}.json"
        filepath = os.path.join("/tmp", filename)
        
        # Create /tmp if it doesn't exist
        os.makedirs("/tmp", exist_ok=True)
        
        with open(filepath, 'w') as f:
            json.dump(training_data, f, indent=2)
        
        # Also try to upload to Supabase storage (if bucket exists)
        try:
            with open(filepath, 'rb') as f:
                supabase.storage.from_("training-data").upload(
                    filename, 
                    f.read(),
                    file_options={"content-type": "application/json"}
                )
            logger.info(f"Uploaded training data to Supabase storage: {filename}")
        except Exception as e:
            logger.warning(f"Could not upload to Supabase storage: {e}")
        
        return f"Collected {len(training_data)} training examples for {category}. Saved to {filepath}"
    except Exception as e:
        logger.error(f"Error collecting training examples: {e}")
        return f"Error collecting training examples: {str(e)}"

@tool
def analyze_error_patterns(category: str) -> str:
    """
    Analyzes patterns in scope errors to identify systematic issues.
    
    Args:
        category: Category to analyze
    
    Returns:
        Analysis of error patterns and recommendations.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        response = supabase.table("jobs")\
            .select("scope, estimated_cost, actual_cost")\
            .eq("status", "completed")\
            .eq("service_category", category)\
            .not_.is_("actual_cost", "null")\
            .limit(50)\
            .execute()
        
        if not response.data:
            return f"No data for {category}"
        
        # Analyze by task type
        task_errors = {}
        material_errors = {}
        size_errors = []
        
        for job in response.data:
            scope = job.get("scope", {})
            if isinstance(scope, str):
                try:
                    scope = json.loads(scope)
                except:
                    scope = {}
            
            actual = float(job.get("actual_cost", 0))
            estimated_cost = job.get("estimated_cost", {})
            
            if isinstance(estimated_cost, dict):
                estimated_mid = (estimated_cost.get("min", 0) + estimated_cost.get("max", 0)) / 2
            else:
                estimated_mid = estimated_cost or 0
            
            error_pct = ((estimated_mid - actual) / actual * 100) if actual > 0 else 0
            size_errors.append((estimated_mid, actual, error_pct))
            
            # Track errors by task (if scope has tasks)
            if isinstance(scope, dict):
                tasks = scope.get("tasks", [])
                if not tasks and "summary" in scope:
                    # Try to extract tasks from summary
                    tasks = [{"name": "General work", "materials": []}]
                
                for task in tasks:
                    task_name = task.get("name", "Unknown") if isinstance(task, dict) else str(task)
                    if task_name not in task_errors:
                        task_errors[task_name] = []
                    task_errors[task_name].append(error_pct)
                    
                    # Track material errors
                    if isinstance(task, dict):
                        materials = task.get("materials", [])
                        for material in materials:
                            if isinstance(material, dict):
                                mat_name = material.get("item", material.get("name", "Unknown"))
                                if mat_name not in material_errors:
                                    material_errors[mat_name] = []
                                material_errors[mat_name].append(error_pct)
        
        # Find problematic areas
        analysis = f"ERROR PATTERN ANALYSIS: {category}\n" + "=" * 50 + "\n\n"
        
        # Overall stats
        avg_error = sum(e[2] for e in size_errors) / len(size_errors) if size_errors else 0
        analysis += f"Overall Average Error: {avg_error:+.1f}%\n"
        analysis += f"Jobs Analyzed: {len(size_errors)}\n\n"
        
        # Size-based errors
        small_jobs = [e for e in size_errors if e[0] < 1000]
        large_jobs = [e for e in size_errors if e[0] > 5000]
        
        if small_jobs:
            avg_small_error = sum(e[2] for e in small_jobs) / len(small_jobs)
            analysis += f"Small jobs (<$1k) error: {avg_small_error:+.1f}%\n"
        if large_jobs:
            avg_large_error = sum(e[2] for e in large_jobs) / len(large_jobs)
            analysis += f"Large jobs (>$5k) error: {avg_large_error:+.1f}%\n"
        
        analysis += "\nTASKS WITH HIGHEST ERRORS:\n"
        if task_errors:
            sorted_tasks = sorted(task_errors.items(), key=lambda x: abs(sum(x[1])/len(x[1])) if x[1] else 0, reverse=True)[:5]
            for task, errors in sorted_tasks:
                if errors:
                    avg_error = sum(errors) / len(errors)
                    analysis += f"  - {task}: {avg_error:+.1f}% average error ({len(errors)} samples)\n"
        else:
            analysis += "  - No task-level data available\n"
        
        analysis += "\nMATERIALS OFTEN MIS-PRICED:\n"
        if material_errors:
            sorted_materials = sorted(material_errors.items(), key=lambda x: abs(sum(x[1])/len(x[1])) if x[1] else 0, reverse=True)[:5]
            for mat, errors in sorted_materials:
                if errors:
                    avg_error = sum(errors) / len(errors)
                    analysis += f"  - {mat}: {avg_error:+.1f}% average error ({len(errors)} samples)\n"
        else:
            analysis += "  - No material-level data available\n"
        
        return analysis
    except Exception as e:
        logger.error(f"Error analyzing patterns: {e}")
        return f"Error analyzing patterns: {str(e)}"

@tool
def test_model_configuration(model_id: str, test_prompt: str) -> str:
    """
    Tests a different model to see if it produces better scopes.
    
    Args:
        model_id: HuggingFace model ID to test
        test_prompt: Sample prompt to test with
    
    Returns:
        Test results and comparison.
    """
    try:
        import requests
        import time
        
        # Test with HF Inference API (free)
        api_url = f"https://api-inference.huggingface.co/models/{model_id}"
        headers = {"Authorization": f"Bearer {os.environ.get('HF_TOKEN')}"}
        
        start = time.time()
        response = requests.post(
            api_url,
            headers=headers,
            json={"inputs": test_prompt, "parameters": {"max_new_tokens": 500}},
            timeout=30
        )
        latency = time.time() - start
        
        if response.status_code != 200:
            error_msg = response.text[:200] if response.text else "Unknown error"
            return f"Model {model_id} failed (status {response.status_code}): {error_msg}"
        
        result = response.json()
        output = ""
        if isinstance(result, list) and len(result) > 0:
            output = result[0].get("generated_text", "")
        elif isinstance(result, dict):
            output = result.get("generated_text", str(result))
        else:
            output = str(result)
        
        return f"""
MODEL TEST: {model_id}
Latency: {latency:.2f}s
Output preview: {output[:500]}...

Quality check:
- Contains JSON: {"{{" in output and "}}" in output}
- Has estimate fields: {"total_estimate" in output.lower() or "cost" in output.lower()}
- Response length: {len(output)} chars
"""
    except Exception as e:
        logger.error(f"Error testing model: {e}")
        return f"Error testing model: {str(e)}"

@tool
def create_lora_config(category: str) -> str:
    """
    Creates a LoRA fine-tuning configuration for a category.
    LoRA is 90%+ cheaper than full fine-tuning.
    
    Args:
        category: Category to create config for
    
    Returns:
        Path to the config file and instructions.
    """
    try:
        safe_category = category.replace('/', '_').replace(' ', '_').replace('&', 'and').lower()
        
        config = {
            "base_model": "meta-llama/Llama-3.1-8B",
            "lora_config": {
                "r": 16,  # LoRA rank
                "lora_alpha": 32,
                "target_modules": ["q_proj", "v_proj", "k_proj", "o_proj"],
                "lora_dropout": 0.05,
                "bias": "none",
                "task_type": "CAUSAL_LM"
            },
            "training_config": {
                "num_train_epochs": 3,
                "per_device_train_batch_size": 4,
                "gradient_accumulation_steps": 4,
                "learning_rate": 2e-4,
                "warmup_ratio": 0.03,
                "max_seq_length": 2048,
                "output_dir": f"./lora-fairtrade-{safe_category}"
            },
            "category": category,
            "created_at": datetime.now().isoformat()
        }
        
        filename = f"lora_config_{safe_category}.json"
        filepath = os.path.join("/tmp", filename)
        os.makedirs("/tmp", exist_ok=True)
        
        with open(filepath, 'w') as f:
            json.dump(config, f, indent=2)
        
        return f"""
LoRA Config created: {filepath}

To fine-tune on Google Colab (FREE):
1. Upload training data and config
2. Run the training notebook (see schedule_training_job tool)
3. Model will be pushed to HuggingFace Hub

Config saved to: {filepath}
"""
    except Exception as e:
        logger.error(f"Error creating LoRA config: {e}")
        return f"Error creating LoRA config: {str(e)}"

@tool
def schedule_training_job(category: str, training_data_path: str) -> str:
    """
    Schedules a training job using free compute resources.
    Options: Google Colab, Kaggle, HuggingFace Spaces
    
    Args:
        category: Category being trained
        training_data_path: Path to training data
    
    Returns:
        Instructions for running the training.
    """
    try:
        safe_category = category.replace('/', '_').replace(' ', '_').replace('&', 'and').lower()
        
        notebook_content = f'''# FairTradeWorker Fine-Tuning: {category}
# Run this in Google Colab (FREE GPU) or Kaggle

!pip install -q transformers peft datasets accelerate bitsandbytes

import json
from datasets import Dataset
from transformers import AutoModelForCausalLM, AutoTokenizer, TrainingArguments, Trainer
from peft import LoraConfig, get_peft_model

# Load training data (upload {training_data_path} to Colab first)
with open('{training_data_path}', 'r') as f:
    data = json.load(f)

print(f"Loaded {{len(data)}} training examples")

# Prepare dataset
formatted = [{{
    'text': f"### Input:\\n{{d['input']}}\\n\\n### Output:\\n{{d['output']}}"
}} for d in data]
dataset = Dataset.from_list(formatted)

# Load base model with 4-bit quantization (fits in free Colab GPU)
print("Loading model...")
model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    load_in_4bit=True,
    device_map="auto"
)
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer.pad_token = tokenizer.eos_token

# Add LoRA
print("Adding LoRA adapters...")
lora_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)
model = get_peft_model(model, lora_config)

# Tokenize
def tokenize(examples):
    return tokenizer(examples['text'], truncation=True, max_length=1024, padding="max_length")
tokenized = dataset.map(tokenize, batched=True)

# Train
print("Starting training...")
trainer = Trainer(
    model=model,
    train_dataset=tokenized,
    args=TrainingArguments(
        output_dir="./output",
        num_train_epochs=3,
        per_device_train_batch_size=2,
        gradient_accumulation_steps=8,
        learning_rate=2e-4,
        warmup_ratio=0.03,
        logging_steps=10,
        save_strategy="epoch"
    )
)
trainer.train()

# Push to Hub (requires HF login: huggingface-cli login)
print("Pushing to HuggingFace Hub...")
model.push_to_hub("your-username/fairtrade-{safe_category}")
print("Training complete!")
'''
        
        notebook_path = os.path.join("/tmp", f"finetune_{safe_category}.ipynb")
        os.makedirs("/tmp", exist_ok=True)
        
        # Create Jupyter notebook format
        notebook = {
            "cells": [{
                "cell_type": "code",
                "source": notebook_content.split('\n'),
                "metadata": {},
                "outputs": [],
                "execution_count": None
            }],
            "metadata": {
                "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                "accelerator": "GPU"
            },
            "nbformat": 4,
            "nbformat_minor": 4
        }
        
        with open(notebook_path, 'w') as f:
            json.dump(notebook, f, indent=2)
        
        return f"""
Training notebook created: {notebook_path}

TO RUN (FREE):
1. Go to colab.research.google.com
2. Upload this notebook
3. Change runtime to GPU (Runtime > Change runtime type > T4 GPU)
4. Upload your training data file: {training_data_path}
5. Run all cells
6. Model will be pushed to HuggingFace Hub

Estimated training time: 30-60 minutes
Cost: $0 (Colab free tier)
"""
    except Exception as e:
        logger.error(f"Error creating training job: {e}")
        return f"Error creating training job: {str(e)}"

# =============================================================================
# THE TRAINING AGENT
# =============================================================================

def create_training_agent():
    """Creates the model training/improvement agent."""
    
    model = InferenceClientModel(
        model_id="Qwen/Qwen2.5-Coder-32B-Instruct",
        token=os.environ.get("HF_TOKEN")
    )
    
    agent = CodeAgent(
        tools=[
            collect_training_examples,
            analyze_error_patterns,
            test_model_configuration,
            create_lora_config,
            schedule_training_job
        ],
        model=model,
        max_steps=8
    )
    
    return agent

def run_training_cycle():
    """Runs one training data collection and analysis cycle."""
    
    logger.info("=" * 60)
    logger.info("STARTING TRAINING CYCLE")
    logger.info("=" * 60)
    
    agent = create_training_agent()
    
    mission = """
    You are the FairTradeWorker Training Agent. Your job is to prepare
    data and configurations for model improvement.
    
    DO THIS NOW:
    
    1. For each category, check if we have enough training examples (50+)
       - If not, collect more from completed jobs
       - Focus on categories with worst accuracy first
    
    2. Analyze error patterns to understand what's going wrong
       - Identify systematic issues
       - Note which tasks/materials are consistently mis-priced
    
    3. Create LoRA configs for categories with enough data (50+ examples)
    
    4. Test if alternative models might work better:
       - Try: mistralai/Mistral-7B-Instruct-v0.3
       - Try: Qwen/Qwen2.5-7B-Instruct
       - Compare to current model
    
    5. Generate training notebooks for the categories that need improvement
    
    Focus on categories with worst accuracy first.
    Be conservative - only create training configs if we have enough data.
    """
    
    try:
        result = agent.run(mission)
        logger.info(f"Training cycle completed: {result}")
    except Exception as e:
        logger.error(f"Training cycle failed: {e}")
    
    logger.info("=" * 60)
    logger.info("TRAINING CYCLE COMPLETE")
    logger.info("=" * 60)

# =============================================================================
# MULTI-AGENT ORCHESTRATION
# =============================================================================

def run_full_improvement_pipeline():
    """
    Runs both agents together:
    1. Improvement agent analyzes and adjusts
    2. Training agent prepares next-gen model
    """
    try:
        from improvement_agent import run_improvement_cycle
    except ImportError:
        logger.error("improvement_agent module not found. Run training cycle only.")
        run_training_cycle()
        return
    
    print("\n" + "=" * 60)
    print("PHASE 1: ACCURACY IMPROVEMENT")
    print("=" * 60)
    run_improvement_cycle()
    
    print("\n" + "=" * 60)
    print("PHASE 2: MODEL TRAINING PREP")
    print("=" * 60)
    run_training_cycle()
    
    print("\n" + "=" * 60)
    print("PIPELINE COMPLETE")
    print("=" * 60)
    print("""
NEXT STEPS (manual, when you have time):
1. Review agent_notes table for improvement suggestions
2. Check /tmp/ for training notebooks and data
3. Run training in Google Colab if accuracy < 85%
4. Update model endpoint in Edge Function after training

The agents will continue monitoring. Go rest.
""")

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--full":
        run_full_improvement_pipeline()
    else:
        run_training_cycle()

