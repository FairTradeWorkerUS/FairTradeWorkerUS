# Scope Aggregation & PDF Generation Guide

## Overview

The scope aggregation system combines audio transcription and frame analyses into a structured job scope using AI, then generates professional PDFs.

## How It Works

### Step 1: Video Analysis
- Audio transcription (Groq Whisper)
- Frame analysis (Groq LLaVA or Hugging Face)
- Smart frame deduplication (saves 50-70% API calls)

### Step 2: Scope Aggregation
- Combines transcription + frame analyses
- Uses Groq Llama 3.1 8B Instant (FREE)
- Applies category-specific templates
- Generates structured JSON scope

### Step 3: PDF Generation
- Creates professional PDF from scope JSON
- Glassmorphism styling
- Includes all tasks, materials, costs
- Uploads to Supabase Storage

## Category Templates

Each category has default rate ranges:

| Category | Labor Rate Range | Key Focus Areas |
|----------|-----------------|-----------------|
| Concrete | $55-95/hr | Foundations, driveways, patios |
| Interior & Finish | $35-65/hr | Paint, drywall, flooring, trim |
| Plumbing | $50-100/hr | Fixtures, pipes, demo, tile |
| Electrical | $60-120/hr | Wiring, panels, permits |
| HVAC | $60-120/hr | Ducts, units, installation |
| Exterior & Lifestyle | $40-80/hr | Roofing, siding, landscaping |
| Structural | $55-95/hr | Framing, concrete, structural |
| Cleaning | $25-50/hr | Deep clean, organizing |
| Handyman | $35-65/hr | General repairs, maintenance |
| Pests | $40-70/hr | Extermination, prevention |

## Scope Structure

```typescript
interface JobScope {
  summary: string;  // 2-3 sentence description
  tasks: Array<{
    name: string;
    estimated_hours: number;
    materials: Array<{
      item: string;
      quantity: number;
      unit: string;
      estimated_cost: number;
    }>;
  }>;
  labor: {
    estimated_hours: number;
    hourly_rate_range: { low: number; high: number };
  };
  materials_total: number;
  labor_total_range: { low: number; high: number };
  total_estimate_range: { low: number; high: number };
  notes: string[];
  service_tags: string[];
}
```

## Usage

### Basic Usage

```typescript
import { analyzeVideoWithAI } from '@/lib/video-ai-analysis';

const result = await analyzeVideoWithAI(
  videoFile,
  'Plumbing',
  (step, progress) => {
    console.log(`${step}: ${progress}%`);
  },
  true  // generateScope = true
);

if (result.scope) {
  console.log('Scope generated:', result.scope);
  console.log('Estimate:', result.scope.total_estimate_range);
}
```

### With Category Template

```typescript
const categoryTemplate = {
  labor_rate: 75.00,
  material_markup: 1.20,  // 20% markup
  buffer_pct: 12.00       // 12% buffer
};

const result = await analyzeVideoWithAI(
  videoFile,
  'Plumbing',
  undefined,
  true,
  categoryTemplate
);
```

### Generate PDF

```typescript
import { generateScopePDF, uploadScopePDF } from '@/lib/pdf-generator';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Generate PDF
const pdfBytes = await generateScopePDF(
  result.scope!,
  'Plumbing',
  'job-123',
  'John Doe'
);

// Upload to Supabase
const pdfUrl = await uploadScopePDF(
  pdfBytes,
  'scope-123',
  supabase
);

console.log('PDF URL:', pdfUrl);
```

## PDF Features

- **Professional Design**: Glassmorphism styling
- **Complete Breakdown**: Tasks, materials, labor, totals
- **Category-Specific**: Uses appropriate rate ranges
- **Signed URLs**: Secure, time-limited access (1 hour)
- **Multi-Page**: Automatically handles long scopes

## Fine-Tuning

### Training Data Format

For fine-tuning the scope aggregation model, use this format:

```json
[
  {
    "input": "Category: Plumbing\nDescription: Customer needs faucet replaced...",
    "output": {
      "summary": "Replace kitchen faucet...",
      "tasks": [...],
      "total_estimate_range": {"low": 250, "high": 350}
    }
  }
]
```

### Fine-Tuning Options

1. **Hugging Face** (FREE)
   - Use LoRA for 90% cost reduction
   - Train on Google Colab free tier

2. **Groq** (FREE)
   - Currently uses Llama 3.1 8B Instant
   - Can fine-tune with your data

3. **OpenAI** ($0.008/1K tokens)
   - Full fine-tuning API
   - Best accuracy, but costs money

### LoRA Training (Recommended)

The training agent automatically creates LoRA configs:

```bash
# Training notebook created by agent
python scripts/training_agent.py

# Check /tmp/ for:
# - finetune_[category].ipynb
# - lora_config_[category].json
# - training_data_[category].json
```

## Cost Breakdown

| Service | Cost | Usage |
|---------|------|-------|
| Groq Whisper | FREE | Audio transcription |
| Groq LLaVA | FREE | Frame analysis |
| Groq Llama 3.1 8B | FREE | Scope aggregation |
| PDF Generation | FREE | Client-side |
| Supabase Storage | FREE | PDF storage (up to limits) |
| **Total** | **$0.00** | **Unlimited** |

## Best Practices

1. **Category Selection**: Always specify the correct category for better templates
2. **Historical Scopes**: Pass similar past scopes for better accuracy
3. **Template Updates**: Use category templates from database for consistency
4. **PDF Review**: Always review generated PDFs before sending to customers
5. **Fine-Tuning**: Collect 50+ examples per category before fine-tuning

## Troubleshooting

### "Scope aggregation failed"
- Check Groq API key is set
- Verify video has audio and frames
- Check category name matches templates

### "PDF generation failed"
- Ensure Supabase Storage bucket `scopes` exists
- Check storage permissions
- Verify scope structure is valid

### "Invalid scope structure"
- AI may have returned malformed JSON
- Check logs for raw AI response
- Retry with different temperature (lower = more consistent)

## Next Steps

1. ✅ Video analysis working
2. ✅ Scope aggregation implemented
3. ✅ PDF generation ready
4. ⏳ Collect training data (50+ examples per category)
5. ⏳ Fine-tune models for better accuracy
6. ⏳ Deploy to production

---

**The complete pipeline is ready. Upload a video and get a professional scope PDF! 📄**

