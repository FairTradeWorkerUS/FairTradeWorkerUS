# FairTradeWorker Autonomous Improvement System

## 🤖 Overview

The Autonomous Improvement System continuously improves your video scoping pipeline while you're away. It uses AI agents to monitor accuracy, adjust templates, and learn from feedback - all for **$0** using free APIs.

## What It Does

1. **Monitors Scope Accuracy** - Compares estimated costs to actual job costs
2. **Auto-Adjusts Templates** - Updates pricing templates when errors > 10%
3. **Searches Pricing Data** - Finds current material costs and updates baselines
4. **Tests Prompt Variations** - Experiments with better prompts for AI models
5. **Integrates with Intelligence API** - Uses learning feedback from Intelligence endpoints
6. **Logs Everything** - All changes are logged for your review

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
# Run once
python scripts/improvement_agent.py --once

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
3. The workflow (`.github/workflows/improve-scopes.yml`) will run automatically every 6 hours
4. Or trigger manually: Actions → "Improve Scope Accuracy" → Run workflow

#### Option C: HuggingFace Spaces (FREE Web Interface)

1. Go to https://huggingface.co/spaces
2. Create new Space
3. Choose **Gradio SDK**
4. Upload `scripts/hf_spaces_app.py` as `app.py`
5. Add environment variables in Space settings
6. Deploy!

## How It Works

### The Agent's Mission

Every 6 hours, the agent:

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

### Tools Available to the Agent

- `get_scope_accuracy_report(category)` - Analyzes accuracy for a category
- `update_category_template(category, type, value)` - Updates pricing templates
- `search_pricing_data(material, region)` - Searches for current prices
- `test_prompt_variation(category, prompt, input)` - Tests prompt improvements
- `save_improvement_note(note, category, type)` - Saves findings
- `get_recent_feedback(limit)` - Gets user feedback
- `get_intelligence_learning_stats()` - Gets Intelligence API learning data
- `update_intelligence_prompt(endpoint, prompt)` - Updates API prompts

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

## Next Steps

1. ✅ Run database setup SQL
2. ✅ Set environment variables
3. ✅ Choose deployment method (GitHub Actions recommended)
4. ✅ Let it run for a week
5. ✅ Review agent notes
6. ✅ Adjust thresholds if needed

## Support

- Check logs: `agent_improvements.log`
- Review database: `agent_notes` table
- GitHub Actions: View workflow runs
- HuggingFace Spaces: Use web interface

---

**The agent is now working. Go take your break. 🤖**

