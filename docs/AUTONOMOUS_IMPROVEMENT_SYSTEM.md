# FairTradeWorker Autonomous Systems

## 🤖 Overview

FairTradeWorker includes **three autonomous AI systems** that work continuously while you're away:

1. **Improvement System** - Improves scope accuracy and pricing templates
2. **Training System** - Prepares ML models for fine-tuning
3. **Development System** - Detects bugs, generates fixes, and queues for approval

All systems use **$0** using free APIs and run automatically.

## What It Does

### Improvement Agent
1. **Monitors Scope Accuracy** - Compares estimated costs to actual job costs
2. **Auto-Adjusts Templates** - Updates pricing templates when errors > 10%
3. **Searches Pricing Data** - Finds current material costs and updates baselines
4. **Tests Prompt Variations** - Experiments with better prompts for AI models
5. **Integrates with Intelligence API** - Uses learning feedback from Intelligence endpoints
6. **Logs Everything** - All changes are logged for your review

### Training Agent (NEW)
1. **Collects Training Data** - Gathers completed jobs with actual costs
2. **Analyzes Error Patterns** - Identifies systematic issues in scoping
3. **Tests Model Configurations** - Experiments with different AI models
4. **Creates LoRA Configs** - Prepares fine-tuning configurations
5. **Generates Training Notebooks** - Creates Google Colab notebooks for free training
6. **Prepares Next-Gen Models** - Sets up model improvements for future deployment

## Cost: $0

- Uses **HuggingFace Inference API** (free tier)
- Uses **Groq API** (free tier - you already have this)
- Runs on **GitHub Actions** (2000 free minutes/month) or **HuggingFace Spaces** (free)

## Quick Setup (5 minutes)

### 1. Install Dependencies

```bash
pip install smolagents supabase schedule requests
```

### 2. Set Environment Variables

```bash
export HF_TOKEN="your_huggingface_token"  # Get from https://huggingface.co/settings/tokens
export GROQ_API_KEY="your_groq_api_key"   # You already have this
export SUPABASE_URL="your_supabase_url"
export SUPABASE_KEY="your_supabase_service_role_key"
```

### 3. Run Database Setup

1. Open Supabase SQL Editor
2. Copy contents of `scripts/setup_improvement_agent.sql`
3. Run it to create all necessary tables

### 4. Choose How to Run

#### Option A: Local (Your Machine)

```bash
# Run improvement agent once
python scripts/improvement_agent.py --once

# Run training agent once
python scripts/training_agent.py

# Run both agents together
python scripts/training_agent.py --full

# Run scheduled (every 6 hours)
python scripts/improvement_agent.py --scheduled
```

#### Option B: GitHub Actions (FREE Cloud - Recommended)

1. Go to your GitHub repo → Settings → Secrets and variables → Actions
2. Add these secrets:
   - `HF_TOKEN`
   - `GROQ_API_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_KEY`
3. The workflow (`.github/workflows/autonomous-improvement.yml`) will run automatically every 6 hours
4. Or trigger manually: Actions → "🤖 Autonomous Scope Improvement" → Run workflow
   - Choose run type: `improvement`, `training`, or `full`
5. Weekly reports run every Monday at 9am UTC (`.github/workflows/weekly-report.yml`)

#### Option C: HuggingFace Spaces (FREE Web Interface)

1. Go to https://huggingface.co/spaces
2. Create new Space
3. Choose **Gradio SDK**
4. Upload `scripts/hf_spaces_app.py` as `app.py`
5. Add environment variables in Space settings
6. Deploy!

## How It Works

### The Improvement Agent's Mission

Every 6 hours, the improvement agent:

1. **Checks Accuracy** for all 10 service categories:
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

2. **Makes Adjustments** when errors > 10%:
   - If over-estimating: Reduces labor_rate or material_markup by 3-5%
   - If under-estimating: Increases buffer_pct by 3-5%
   - Saves notes explaining reasoning

3. **Checks Intelligence API Learning**:
   - Reviews learning feedback from Intelligence endpoints
   - Suggests prompt improvements based on accuracy trends

4. **Reviews User Feedback**:
   - Analyzes thumbs up/down and comments
   - Identifies patterns and issues

5. **Searches Pricing Data**:
   - Finds current material costs
   - Updates pricing baselines

6. **Saves Summary**:
   - All findings logged for human review

### The Training Agent's Mission

Every 6 hours (after improvement agent), the training agent:

1. **Collects Training Data**:
   - Gathers completed jobs with actual costs
   - Formats them as training examples
   - Saves to `/tmp/` and Supabase storage

2. **Analyzes Error Patterns**:
   - Identifies which tasks are consistently mis-priced
   - Finds materials that are often wrong
   - Detects size-based error patterns

3. **Tests Alternative Models**:
   - Tests Mistral-7B, Qwen-7B, etc.
   - Compares latency and quality
   - Recommends best model for each category

4. **Creates LoRA Configs**:
   - Generates fine-tuning configurations
   - Only for categories with 50+ examples
   - Saves configs for manual training

5. **Generates Training Notebooks**:
   - Creates Google Colab notebooks
   - Ready-to-run fine-tuning scripts
   - Includes all dependencies and setup

### Tools Available to the Agents

**Improvement Agent Tools:**
- `get_scope_accuracy_report(category)` - Analyzes accuracy for a category
- `update_category_template(category, type, value)` - Updates pricing templates
- `search_pricing_data(material, region)` - Searches for current prices
- `test_prompt_variation(category, prompt, input)` - Tests prompt improvements
- `save_improvement_note(note, category, type)` - Saves findings
- `get_recent_feedback(limit)` - Gets user feedback
- `get_intelligence_learning_stats()` - Gets Intelligence API learning data
- `update_intelligence_prompt(endpoint, prompt)` - Updates API prompts

**Training Agent Tools:**
- `collect_training_examples(category, min_examples)` - Collects training data
- `analyze_error_patterns(category)` - Analyzes systematic errors
- `test_model_configuration(model_id, prompt)` - Tests alternative models
- `create_lora_config(category)` - Creates fine-tuning configs
- `schedule_training_job(category, data_path)` - Generates training notebooks

## Database Tables

The system uses these tables (created by setup SQL):

- `template_changes` - Tracks all template adjustments
- `agent_notes` - Notes for human review
- `category_templates` - Pricing templates for each category
- `scope_feedback` - User feedback on scopes
- `intelligence_prompt_updates` - Prompt improvements
- `intelligence_learning_feedback` - Learning data from Intelligence API

## Integration with Intelligence API

The agent integrates with your existing Intelligence API learning system:

1. **Reads Learning Feedback** - Gets accuracy and confidence data
2. **Suggests Prompt Updates** - Based on performance trends
3. **Tracks Improvements** - Monitors how changes affect accuracy

## Monitoring

### View Logs

```bash
# Local logs
tail -f agent_improvements.log

# GitHub Actions logs
# Go to Actions tab → Click on latest run → View logs

# HuggingFace Spaces
# Use the web interface to view logs
```

### Review Agent Notes

```sql
-- In Supabase SQL Editor
SELECT * FROM agent_notes 
WHERE status = 'pending_review'
ORDER BY created_at DESC;
```

### Check Template Changes

```sql
-- See all adjustments made
SELECT * FROM template_changes
ORDER BY changed_at DESC
LIMIT 20;
```

## Safety Features

1. **Conservative Adjustments** - Only 3-5% changes at a time
2. **Human Review** - All changes logged for approval
3. **Rollback Capability** - Old values stored in `template_changes`
4. **Status Tracking** - Notes marked as `pending_review`
5. **Error Handling** - Graceful failures, continues on errors

## Customization

### Adjust Schedule

Edit `.github/workflows/improve-scopes.yml`:

```yaml
schedule:
  - cron: '0 */6 * * *'  # Every 6 hours
  # Change to '0 */12 * * *' for every 12 hours
```

### Change Adjustment Threshold

Edit `scripts/improvement_agent.py`:

```python
# In run_improvement_cycle(), change:
# "For any category with >10% average error:"
# To: "For any category with >15% average error:"
```

### Add Custom Tools

Add new `@tool` functions to `scripts/improvement_agent.py`:

```python
@tool
def my_custom_tool(param: str) -> str:
    """Description of what it does."""
    # Your code here
    return "result"
```

Then add to the agent's tools list in `create_improvement_agent()`.

## Troubleshooting

### "smolagents not installed"
```bash
pip install smolagents
```

### "HF_TOKEN not configured"
- Get token from https://huggingface.co/settings/tokens
- Add to environment variables or GitHub Secrets

### "No completed jobs found"
- The agent needs jobs with `status = 'completed'` and `actual_cost` set
- Add some test data or wait for real completions

### Agent not making changes
- Check logs for errors
- Verify database tables exist
- Ensure service role key has write permissions

## Best Practices

1. **Start Small** - Let it run for a week before reviewing
2. **Monitor Logs** - Check weekly for any issues
3. **Review Notes** - Review agent notes monthly
4. **Trust the Process** - Small adjustments compound over time
5. **Keep Data Clean** - Ensure `actual_cost` is set on completed jobs

## Cost Breakdown

| Service | Cost | Usage |
|---------|------|-------|
| HuggingFace Inference | FREE | Qwen2.5-Coder-32B |
| Groq API | FREE | Testing prompts |
| GitHub Actions | FREE | 2000 min/month |
| Supabase | FREE | Database storage |
| **Total** | **$0.00** | **Unlimited** |

## Model Training Workflow

When the training agent identifies a category that needs improvement:

1. **Collect Training Data** (automatic)
   - Agent collects 50+ examples from completed jobs
   - Formats them as input/output pairs
   - Saves to `/tmp/training_data_[category]_[date].json`

2. **Analyze Patterns** (automatic)
   - Identifies systematic errors
   - Finds problematic tasks/materials
   - Generates analysis report

3. **Create Training Config** (automatic)
   - Generates LoRA configuration
   - Saves to `/tmp/lora_config_[category].json`

4. **Generate Notebook** (automatic)
   - Creates Google Colab training notebook
   - Saves to `/tmp/finetune_[category].ipynb`

5. **Manual Training** (you do this when ready)
   - Upload notebook to Google Colab
   - Upload training data file
   - Run training (30-60 minutes, FREE)
   - Model pushed to HuggingFace Hub

6. **Deploy** (manual)
   - Update model endpoint in your code
   - Test new model
   - Monitor accuracy improvements

## Next Steps

1. ✅ Run database setup SQL
2. ✅ Set environment variables
3. ✅ Choose deployment method (GitHub Actions recommended)
4. ✅ Let it run for a week
5. ✅ Review agent notes
6. ✅ Check `/tmp/` for training notebooks
7. ✅ Run training in Colab when ready
8. ✅ Adjust thresholds if needed

## 🤖 Autonomous Development System

### Overview

The **Autonomous Development System** handles bugs, improvements, and scaling automatically. You approve batched changes every 4 hours with **ONE click**.

### What It Does Automatically

- **Monitors for bugs** - Error logs, user reports, crash analytics
- **Generates fixes** - Uses AI (Groq) to analyze and fix bugs
- **Runs tests** - Syntax checks, linting, unit tests
- **Queues for approval** - Batches all changes for review
- **Sends notifications** - Slack/Discord when batch is ready

### What You Do

1. Check your phone/Slack once every 4 hours
2. Review summary: "5 bugs fixed, 2 improvements, all tests passing"
3. Tap "Approve All" or review individually
4. That's it!

### Setup

1. Run database setup SQL (includes new tables)
2. Set environment variables:
   ```bash
   export GROQ_API_KEY="your_key"
   export SUPABASE_URL="your_url"
   export SUPABASE_KEY="your_key"
   ```
3. Deploy via GitHub Actions (`.github/workflows/autonomous-dev.yml`)

### How It Works

1. **Bug Detection** - Monitors:
   - Error logs (`error_logs` table)
   - User reports (`bug_reports` table)
   - Crash analytics (`crash_reports` table)

2. **AI Fix Generation** - For each bug:
   - Analyzes root cause
   - Generates minimal fix
   - Provides explanation

3. **Testing** - Runs:
   - Syntax validation
   - Linting
   - Unit tests (if applicable)

4. **Approval Queue** - Batches changes:
   - Groups by 4-hour windows
   - Prioritizes (Critical → High → Medium → Low)
   - Queues for review

5. **Notification** - Sends:
   - Summary of changes
   - Test results
   - Approval link

### Database Tables

- `error_logs` - Application errors
- `bug_reports` - User-submitted bugs
- `crash_reports` - Mobile app crashes
- `approval_queue` - Batched changes awaiting approval

### Cost: $0

- Bug detection: Free (Supabase)
- AI fixes: Free (Groq API)
- Testing: Free (GitHub Actions)
- Notifications: Free (Slack/Discord webhooks)

## Support

- Check logs: `agent_improvements.log`, `autonomous_dev.log`
- Review database: `agent_notes`, `approval_queue` tables
- GitHub Actions: View workflow runs
- HuggingFace Spaces: Use web interface

---

**All three systems are now working. Go take your break. 🤖**

