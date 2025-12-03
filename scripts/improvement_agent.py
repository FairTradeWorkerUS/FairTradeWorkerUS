# =============================================================================
# FairTradeWorker Autonomous Improvement System
# =============================================================================
# This system uses HuggingFace smolagents to continuously improve your
# video scoping pipeline while you're away. Set it up, start it, walk away.
#
# What it does:
# 1. Monitors scope accuracy against actual job costs
# 2. Auto-adjusts prompts and templates based on feedback
# 3. Searches for better pricing data and updates baselines
# 4. Tests new model configurations
# 5. Logs everything so you can review improvements
#
# Cost: $0 (uses free HF Inference API + Groq)
# =============================================================================

import os
import json
import time
import logging
from datetime import datetime
from typing import Optional
from pathlib import Path

# =============================================================================
# PART 1: INSTALLATION & SETUP
# =============================================================================
"""
Run these commands first:
pip install smolagents --break-system-packages
pip install supabase --break-system-packages
pip install schedule --break-system-packages

Set environment variables:
export HF_TOKEN="your_huggingface_token"
export GROQ_API_KEY="your_groq_api_key"  
export SUPABASE_URL="your_supabase_url"
export SUPABASE_KEY="your_supabase_service_role_key"
"""

# =============================================================================
# PART 2: THE SELF-IMPROVING AGENT
# =============================================================================

try:
    from smolagents import CodeAgent, tool, InferenceClientModel
except ImportError:
    print("ERROR: smolagents not installed. Run: pip install smolagents")
    exit(1)

# Configure logging - everything the agent does gets logged
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('agent_improvements.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# -----------------------------------------------------------------------------
# CUSTOM TOOLS FOR THE AGENT
# -----------------------------------------------------------------------------

@tool
def get_scope_accuracy_report(category: str) -> str:
    """
    Analyzes how accurate our scopes have been for a given category.
    Compares estimated costs to actual costs from completed jobs.
    
    Args:
        category: The job category to analyze (e.g., "Concrete", "Plumbing")
    
    Returns:
        A report showing accuracy metrics and problem areas.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        # Get completed jobs with actual costs
        response = supabase.table("jobs")\
            .select("scope, estimated_cost, actual_cost, service_category")\
            .eq("status", "completed")\
            .eq("service_category", category)\
            .not_.is_("actual_cost", "null")\
            .limit(50)\
            .execute()
        
        if not response.data:
            return f"No completed jobs with actual costs found for {category}"
        
        # Calculate accuracy
        results = []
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
                estimated_low = estimated_cost.get("min", 0)
                estimated_high = estimated_cost.get("max", 0)
            else:
                estimated_low = estimated_high = estimated_cost or 0
            
            estimated_mid = (estimated_low + estimated_high) / 2 if estimated_low > 0 else estimated_high
            
            error_pct = ((estimated_mid - actual) / actual) * 100 if actual > 0 else 0
            in_range = estimated_low <= actual <= estimated_high if estimated_low > 0 else False
            
            results.append({
                "estimated": estimated_mid,
                "actual": actual,
                "error_pct": error_pct,
                "in_range": in_range
            })
        
        # Aggregate stats
        if not results:
            return f"No valid data for {category}"
        
        avg_error = sum(r["error_pct"] for r in results) / len(results)
        in_range_pct = sum(1 for r in results if r["in_range"]) / len(results) * 100
        
        # Find patterns in errors
        over_estimates = [r for r in results if r["error_pct"] > 15]
        under_estimates = [r for r in results if r["error_pct"] < -15]
        
        report = f"""
SCOPE ACCURACY REPORT: {category}
================================
Jobs Analyzed: {len(results)}
Average Error: {avg_error:.1f}%
In-Range Accuracy: {in_range_pct:.1f}%
Over-estimates (>15%): {len(over_estimates)} jobs
Under-estimates (<-15%): {len(under_estimates)} jobs

RECOMMENDATION:
"""
        
        if avg_error > 10:
            report += "- Estimates trending HIGH. Consider reducing labor hours or material costs.\n"
        elif avg_error < -10:
            report += "- Estimates trending LOW. Increase buffer or add hidden cost items.\n"
        else:
            report += "- Accuracy is good. Continue monitoring.\n"
        
        return report
    except Exception as e:
        logger.error(f"Error getting scope accuracy: {e}")
        return f"Error analyzing {category}: {str(e)}"

@tool
def update_category_template(category: str, adjustment_type: str, adjustment_value: float) -> str:
    """
    Updates the pricing template for a category based on accuracy data.
    
    Args:
        category: The job category to update
        adjustment_type: Type of adjustment - "labor_rate", "material_markup", or "buffer_pct"
        adjustment_value: The percentage to adjust by (e.g., -5 for 5% reduction)
    
    Returns:
        Confirmation of the update made.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        # Get current template
        response = supabase.table("category_templates")\
            .select("*")\
            .eq("category", category)\
            .maybe_single()\
            .execute()
        
        if not response.data:
            # Create new template with defaults
            default_template = {
                "category": category,
                "labor_rate": 50.00,
                "material_markup": 1.15,
                "buffer_pct": 10.00
            }
            supabase.table("category_templates").insert(default_template).execute()
            template = default_template
        else:
            template = response.data
        
        old_value = template.get(adjustment_type, 0)
        
        if adjustment_type == "material_markup":
            new_value = old_value * (1 + adjustment_value / 100)
        else:
            new_value = old_value * (1 + adjustment_value / 100)
        
        # Update template
        supabase.table("category_templates")\
            .update({adjustment_type: new_value})\
            .eq("category", category)\
            .execute()
        
        # Log the change
        supabase.table("template_changes").insert({
            "category": category,
            "adjustment_type": adjustment_type,
            "old_value": old_value,
            "new_value": new_value,
            "changed_at": datetime.now().isoformat(),
            "changed_by": "autonomous_agent"
        }).execute()
        
        return f"Updated {category} {adjustment_type}: {old_value:.2f} -> {new_value:.2f}"
    except Exception as e:
        logger.error(f"Error updating template: {e}")
        return f"Error updating template: {str(e)}"

@tool
def search_pricing_data(material_type: str, region: str) -> str:
    """
    Searches for current pricing data for materials.
    Uses web search to find recent cost data.
    
    Args:
        material_type: The type of material (e.g., "kitchen faucet", "roof shingles")
        region: The geographic region (e.g., "Phoenix AZ", "national average")
    
    Returns:
        Pricing information found from search.
    """
    try:
        from smolagents import DuckDuckGoSearchTool
        
        search = DuckDuckGoSearchTool()
        query = f"{material_type} cost price {region} 2024 2025"
        results = search(query)
        
        return f"Pricing search results for {material_type} in {region}:\n{results}"
    except Exception as e:
        logger.error(f"Error searching pricing: {e}")
        return f"Error searching pricing: {str(e)}"

@tool
def test_prompt_variation(category: str, prompt_variation: str, test_input: str) -> str:
    """
    Tests a variation of the scoping prompt to see if it produces better results.
    
    Args:
        category: The job category
        prompt_variation: The modified prompt to test
        test_input: Sample input to test with
    
    Returns:
        The output from the test and comparison to baseline.
    """
    try:
        import requests
        
        # Call Groq API with the test prompt
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {os.environ.get('GROQ_API_KEY')}",
                "Content-Type": "application/json"
            },
            json={
                "model": "llama-3.1-8b-instant",
                "messages": [{"role": "user", "content": prompt_variation + "\n\n" + test_input}],
                "temperature": 0.2
            }
        )
        
        result = response.json()
        output = result.get("choices", [{}])[0].get("message", {}).get("content", "No output")
        
        return f"Test prompt output:\n{output[:500]}..."
    except Exception as e:
        logger.error(f"Error testing prompt: {e}")
        return f"Error testing prompt: {str(e)}"

@tool
def save_improvement_note(note: str, category: str, improvement_type: str) -> str:
    """
    Saves a note about an improvement or finding for human review.
    
    Args:
        note: The note to save
        category: Related category (or "general")
        improvement_type: Type of improvement ("accuracy", "speed", "cost", "quality")
    
    Returns:
        Confirmation that note was saved.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        supabase.table("agent_notes").insert({
            "note": note,
            "category": category,
            "improvement_type": improvement_type,
            "created_at": datetime.now().isoformat(),
            "status": "pending_review"
        }).execute()
        
        logger.info(f"Saved improvement note: {note[:100]}...")
        return "Note saved for human review."
    except Exception as e:
        logger.error(f"Error saving note: {e}")
        return f"Error saving note: {str(e)}"

@tool
def get_recent_feedback(limit: int = 10) -> str:
    """
    Gets recent user feedback on scopes (thumbs up/down, comments).
    
    Args:
        limit: Number of recent feedback items to retrieve
    
    Returns:
        Recent feedback data.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        response = supabase.table("scope_feedback")\
            .select("*")\
            .order("created_at", desc=True)\
            .limit(limit)\
            .execute()
        
        if not response.data:
            return "No recent feedback found."
        
        feedback_summary = []
        for fb in response.data:
            feedback_summary.append(
                f"- {fb.get('rating', 'N/A')}: {fb.get('comment', 'No comment')} ({fb.get('category', 'Unknown')})"
            )
        
        return "Recent feedback:\n" + "\n".join(feedback_summary)
    except Exception as e:
        logger.error(f"Error getting feedback: {e}")
        return f"Error getting feedback: {str(e)}"

@tool
def get_intelligence_learning_stats() -> str:
    """
    Gets statistics from the Intelligence API learning system.
    Shows how the AI models are improving over time.
    
    Returns:
        Learning statistics and confidence adjustments.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        # Get learning feedback from intelligence system
        response = supabase.table("intelligence_learning_feedback")\
            .select("endpoint, avg_accuracy, total_predictions, confidence_adjustment")\
            .order("timestamp", desc=True)\
            .limit(20)\
            .execute()
        
        if not response.data:
            return "No learning data found yet."
        
        stats = {}
        for entry in response.data:
            endpoint = entry.get("endpoint", "unknown")
            if endpoint not in stats:
                stats[endpoint] = {
                    "avg_accuracy": entry.get("avg_accuracy", 0),
                    "total_predictions": entry.get("total_predictions", 0),
                    "confidence_adjustment": entry.get("confidence_adjustment", 1.0)
                }
        
        report = "Intelligence API Learning Stats:\n"
        report += "=" * 50 + "\n"
        for endpoint, data in stats.items():
            report += f"\n{endpoint}:\n"
            report += f"  Accuracy: {data['avg_accuracy']:.1f}%\n"
            report += f"  Predictions: {data['total_predictions']}\n"
            report += f"  Confidence: {data['confidence_adjustment']:.2f}x\n"
        
        return report
    except Exception as e:
        logger.error(f"Error getting learning stats: {e}")
        return f"Error getting learning stats: {str(e)}"

@tool
def update_intelligence_prompt(endpoint: str, new_prompt: str) -> str:
    """
    Updates the prompt for an Intelligence API endpoint based on learning feedback.
    
    Args:
        endpoint: The API endpoint name (e.g., "job_scope", "instant_quote")
        new_prompt: The improved prompt to use
    
    Returns:
        Confirmation of the update.
    """
    try:
        from supabase import create_client
        
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        
        # Store prompt updates
        supabase.table("intelligence_prompt_updates").insert({
            "endpoint": endpoint,
            "old_prompt": "See previous version",  # Would need to fetch current
            "new_prompt": new_prompt,
            "updated_at": datetime.now().isoformat(),
            "updated_by": "autonomous_agent"
        }).execute()
        
        logger.info(f"Updated prompt for {endpoint}")
        return f"Prompt updated for {endpoint}. Review before deploying."
    except Exception as e:
        logger.error(f"Error updating prompt: {e}")
        return f"Error updating prompt: {str(e)}"

# -----------------------------------------------------------------------------
# THE MAIN IMPROVEMENT AGENT
# -----------------------------------------------------------------------------

def create_improvement_agent():
    """Creates the autonomous improvement agent."""
    
    # Use free HuggingFace model
    model = InferenceClientModel(
        model_id="Qwen/Qwen2.5-Coder-32B-Instruct",  # Free via HF Inference API
        token=os.environ.get("HF_TOKEN")
    )
    
    agent = CodeAgent(
        tools=[
            get_scope_accuracy_report,
            update_category_template,
            search_pricing_data,
            test_prompt_variation,
            save_improvement_note,
            get_recent_feedback,
            get_intelligence_learning_stats,
            update_intelligence_prompt
        ],
        model=model,
        max_steps=10,  # Limit steps to control costs
        verbosity_level=1
    )
    
    return agent

def run_improvement_cycle():
    """Runs one improvement cycle - call this on a schedule."""
    
    logger.info("=" * 60)
    logger.info("STARTING IMPROVEMENT CYCLE")
    logger.info("=" * 60)
    
    agent = create_improvement_agent()
    
    # The agent's mission
    mission = """
    You are the FairTradeWorker Improvement Agent. Your job is to continuously
    improve the accuracy of job scopes and Intelligence API predictions.
    
    DO THIS NOW:
    
    1. Check scope accuracy for each category:
       - Concrete
       - Interior & Finish
       - Plumbing
       - Electrical
       - HVAC
       - Exterior & Lifestyle
       - Structural
       - Cleaning
       - Handyman
       - Pests
    
    2. For any category with >10% average error:
       - If over-estimating: reduce labor_rate or material_markup by 3-5%
       - If under-estimating: increase buffer_pct by 3-5%
       - Save a note explaining your reasoning
    
    3. Check Intelligence API learning stats to see model performance
    
    4. Check recent feedback for complaints or patterns
    
    5. If materials seem mis-priced, search for current pricing data
    
    6. Save a summary note of what you found and did
    
    Be conservative with changes - small adjustments (3-5%) are better than large ones.
    Always log your reasoning.
    """
    
    try:
        result = agent.run(mission)
        logger.info(f"Improvement cycle completed: {result}")
    except Exception as e:
        logger.error(f"Improvement cycle failed: {e}")
    
    logger.info("=" * 60)
    logger.info("IMPROVEMENT CYCLE COMPLETE")
    logger.info("=" * 60)

# =============================================================================
# PART 3: SCHEDULING (RUN IN BACKGROUND)
# =============================================================================

def run_scheduled():
    """Run the agent on a schedule - every 6 hours."""
    try:
        import schedule
    except ImportError:
        print("ERROR: schedule not installed. Run: pip install schedule")
        return
    
    logger.info("Starting scheduled improvement agent...")
    logger.info("Will run every 6 hours. Press Ctrl+C to stop.")
    
    # Run immediately on start
    run_improvement_cycle()
    
    # Then every 6 hours
    schedule.every(6).hours.do(run_improvement_cycle)
    
    while True:
        schedule.run_pending()
        time.sleep(60)  # Check every minute

# =============================================================================
# PART 4: QUICK START
# =============================================================================

if __name__ == "__main__":
    print("""
╔══════════════════════════════════════════════════════════════════╗
║     FairTradeWorker Autonomous Improvement Agent                 ║
╠══════════════════════════════════════════════════════════════════╣
║                                                                  ║
║  QUICK START:                                                    ║
║                                                                  ║
║  1. Set environment variables:                                   ║
║     export HF_TOKEN="your_token"                                 ║
║     export GROQ_API_KEY="your_key"                               ║
║     export SUPABASE_URL="your_url"                               ║
║     export SUPABASE_KEY="your_key"                               ║
║                                                                  ║
║  2. Run the SQL setup in Supabase (see setup.sql)               ║
║                                                                  ║
║  3. Choose how to run:                                           ║
║                                                                  ║
║     A) Local (your machine stays on):                            ║
║        python scripts/improvement_agent.py --scheduled           ║
║                                                                  ║
║     B) GitHub Actions (FREE, runs in cloud):                    ║
║        See .github/workflows/improve-scopes.yml                  ║
║                                                                  ║
║     C) HuggingFace Spaces (FREE, web interface):                 ║
║        See scripts/hf_spaces_app.py                              ║
║                                                                  ║
║  The agent will:                                                 ║
║  - Check accuracy every 6 hours                                  ║
║  - Auto-adjust templates when errors > 10%                      ║
║  - Search for updated pricing data                               ║
║  - Integrate with Intelligence API learning                      ║
║  - Log everything for your review                                ║
║                                                                  ║
║  GO TAKE YOUR BREAK. The agent has this. 🤖                      ║
║                                                                  ║
╚══════════════════════════════════════════════════════════════════╝
    """)
    
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--scheduled":
        run_scheduled()
    elif len(sys.argv) > 1 and sys.argv[1] == "--once":
        run_improvement_cycle()
    else:
        # Print setup instructions
        print("\nTo run once: python scripts/improvement_agent.py --once")
        print("To run scheduled: python scripts/improvement_agent.py --scheduled")
        print("\nOr see .github/workflows/improve-scopes.yml for free cloud execution.")

