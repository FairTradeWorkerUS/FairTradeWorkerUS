# =============================================================================
# FairTradeWorker Improvement Agent - HuggingFace Spaces App
# =============================================================================
# Deploy this to HuggingFace Spaces for free hosting
# Create a new Space at huggingface.co/spaces, choose Gradio SDK
# =============================================================================

import gradio as gr
import os
import sys
from pathlib import Path

# Add parent directory to path to import improvement_agent
sys.path.insert(0, str(Path(__file__).parent.parent))

try:
    from improvement_agent import create_improvement_agent, run_improvement_cycle
except ImportError:
    # Fallback if running in different context
    def create_improvement_agent():
        return None
    def run_improvement_cycle():
        return "Agent not available in this context"

def run_manual_improvement():
    """Run improvement cycle and return logs."""
    try:
        run_improvement_cycle()
        log_path = Path("agent_improvements.log")
        if log_path.exists():
            with open(log_path, 'r') as f:
                content = f.read()
                return content[-5000:] if len(content) > 5000 else content  # Last 5000 chars
        return "Improvement cycle completed. Check logs for details."
    except Exception as e:
        return f"Error: {str(e)}"

def check_category_accuracy(category):
    """Check accuracy for a specific category."""
    try:
        agent = create_improvement_agent()
        if agent is None:
            return "Agent not available. Check environment variables."
        result = agent.run(f"Check scope accuracy for {category} and report findings.")
        return result
    except Exception as e:
        return f"Error: {str(e)}"

def view_agent_notes():
    """View recent agent notes."""
    try:
        from supabase import create_client
        supabase = create_client(
            os.environ.get("SUPABASE_URL"),
            os.environ.get("SUPABASE_KEY")
        )
        response = supabase.table("agent_notes")\
            .select("*")\
            .order("created_at", desc=True)\
            .limit(20)\
            .execute()
        
        if not response.data:
            return "No agent notes found."
        
        notes = []
        for note in response.data:
            notes.append(f"[{note.get('created_at', 'Unknown')}] {note.get('category', 'General')} - {note.get('improvement_type', 'N/A')}\n{note.get('note', '')}\n---")
        
        return "\n\n".join(notes)
    except Exception as e:
        return f"Error: {str(e)}"

# Gradio interface
with gr.Blocks(title="FairTradeWorker Improvement Agent") as demo:
    gr.Markdown("# 🤖 Autonomous Scope Improvement Agent")
    gr.Markdown("This agent continuously improves scope accuracy while you sleep.")
    
    with gr.Tab("Run Improvement Cycle"):
        gr.Markdown("Run a full improvement cycle. This will check all categories and make adjustments.")
        run_btn = gr.Button("Run Full Improvement Cycle", variant="primary")
        output = gr.Textbox(label="Agent Log", lines=20)
        run_btn.click(run_manual_improvement, outputs=output)
    
    with gr.Tab("Check Category"):
        gr.Markdown("Check accuracy for a specific service category.")
        category = gr.Dropdown(
            choices=[
                "Concrete",
                "Interior & Finish",
                "Plumbing",
                "Electrical",
                "HVAC",
                "Exterior & Lifestyle",
                "Structural",
                "Cleaning",
                "Handyman",
                "Pests"
            ],
            label="Category",
            value="Plumbing"
        )
        check_btn = gr.Button("Check Accuracy")
        result = gr.Textbox(label="Results", lines=10)
        check_btn.click(check_category_accuracy, inputs=category, outputs=result)
    
    with gr.Tab("View Agent Notes"):
        gr.Markdown("Review notes and findings from the agent.")
        notes_btn = gr.Button("Load Recent Notes")
        notes_output = gr.Textbox(label="Agent Notes", lines=20)
        notes_btn.click(view_agent_notes, outputs=notes_output)

if __name__ == "__main__":
    demo.launch()

