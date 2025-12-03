# AI Model Setup Guide for Job Site Scope Analysis

## 🎯 Quick Answer: Best Model for Job Site Analysis

**Recommended: GPT-4 Vision (OpenAI)** - Best accuracy, but costs ~$0.01 per image
**Free Alternative: Groq + LLaVA** - Good accuracy, completely FREE
**Budget Option: MiniCPM-V-2** - Lightweight, free, decent results

---

## Option 1: Groq + LLaVA (RECOMMENDED - FREE & EASY)

**Why Groq?** 
- ✅ FREE forever (generous free tier)
- ✅ Super fast inference
- ✅ Easy API (just like OpenAI)
- ✅ No complex setup
- ✅ LLaVA model is excellent for construction analysis

### Setup Steps (5 minutes)

1. **Get Groq API Key** (if you don't have one)
   - Go to: https://console.groq.com
   - Sign up (free, no credit card)
   - Go to **API Keys** → **Create API Key**
   - Copy the key (starts with `gsk_`)

2. **Update Your Code**

Replace the Hugging Face implementation with Groq LLaVA:

```typescript
// src/lib/video-ai-analysis.ts

// Groq API for LLaVA vision analysis (FREE)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const GROQ_LLAVA_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function analyzeFrame(
  frameBuffer: ImageData,
  category: string
): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured');
  }

  try {
    const base64Frame = imageDataToBase64(frameBuffer);
    
    const prompt = `You are an expert construction estimator analyzing a ${category} job site. 
Analyze this image and provide:
1. Visible damage or work needed (be specific)
2. Estimated dimensions/quantities (if visible)
3. Materials you can identify
4. Urgency level (emergency/urgent/normal)
5. Estimated complexity (simple/moderate/complex)

Be concise, professional, and specific.`;

    const response = await fetch(GROQ_LLAVA_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llava-7b-8192', // Groq's LLaVA model
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Frame}`,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.3, // Lower = more consistent
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Groq API error: ${error.error?.message || response.statusText}`);
    }

    const result = await response.json();
    return result.choices[0]?.message?.content || 'Analysis unavailable';
  } catch (error) {
    console.error('Frame analysis error:', error);
    throw error;
  }
}
```

**That's it!** No Hugging Face setup needed. Groq handles everything.

---

## Option 2: OpenAI GPT-4 Vision (BEST ACCURACY - PAID)

**Why GPT-4 Vision?**
- ✅ Best accuracy for construction analysis
- ✅ Understands construction terminology perfectly
- ✅ Can estimate dimensions accurately
- ✅ Costs ~$0.01 per image (very affordable)

### Setup Steps

1. **Get OpenAI API Key**
   - Go to: https://platform.openai.com/api-keys
   - Sign up or log in
   - Create new secret key
   - Copy the key (starts with `sk-`)

2. **Add to `.env`**
   ```bash
   VITE_OPENAI_API_KEY=sk-your-key-here
   ```

3. **Update Code**

```typescript
// src/lib/video-ai-analysis.ts

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || '';
const OPENAI_VISION_URL = 'https://api.openai.com/v1/chat/completions';

export async function analyzeFrame(
  frameBuffer: ImageData,
  category: string
): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  try {
    const base64Frame = imageDataToBase64(frameBuffer);
    
    const prompt = `You are an expert construction estimator with 20+ years of experience analyzing ${category} job sites. 

Analyze this image and provide a detailed assessment:
1. **Visible Issues**: What damage, wear, or work is needed? Be specific.
2. **Dimensions**: Estimate size/area if visible (e.g., "approximately 200 sq ft roof area")
3. **Materials**: What materials are visible? (e.g., "asphalt shingles, plywood decking")
4. **Urgency**: Rate as emergency/urgent/normal based on visible condition
5. **Complexity**: Assess as simple/moderate/complex based on scope
6. **Recommendations**: What should be done first?

Format your response clearly with bullet points. Be professional and specific.`;

    const response = await fetch(OPENAI_VISION_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o', // or 'gpt-4-vision-preview'
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Frame}`,
                },
              },
            ],
          },
        ],
        max_tokens: 800,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`OpenAI API error: ${error.error?.message || response.statusText}`);
    }

    const result = await response.json();
    return result.choices[0]?.message?.content || 'Analysis unavailable';
  } catch (error) {
    console.error('Frame analysis error:', error);
    throw error;
  }
}
```

**Cost**: ~$0.01 per frame analysis (very affordable for production)

---

## Option 3: Hugging Face Setup (If You Really Want It)

If you still want to use Hugging Face, here's the simplest way:

### Step-by-Step Hugging Face Setup

1. **Create Account**
   - Go to: https://huggingface.co/join
   - Sign up (free)

2. **Get Access Token**
   - Go to: https://huggingface.co/settings/tokens
   - Click **New token**
   - Name: `fairtradeworker`
   - Type: **Read** (sufficient)
   - Click **Generate token**
   - **COPY IT IMMEDIATELY** (you won't see it again)

3. **Find the Best Model**
   - Go to: https://huggingface.co/models?pipeline_tag=image-to-text&sort=trending
   - Search for: `llava` or `qwen-vl` or `minicpm-v`
   - **Recommended**: `liuhaotian/llava-v1.6-34b` (best) or `Qwen/Qwen-VL-Chat` (good)

4. **Get Model Endpoint**
   - Click on the model you want
   - Look for **Inference API** section
   - Copy the model ID (e.g., `liuhaotian/llava-v1.6-34b`)

5. **Update Code**

```typescript
// src/lib/video-ai-analysis.ts

const HF_TOKEN = import.meta.env.VITE_HUGGINGFACE_TOKEN || '';
// Use the model ID you found
const HF_MODEL = 'liuhaotian/llava-v1.6-34b'; // or 'Qwen/Qwen-VL-Chat'
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;

export async function analyzeFrame(
  frameBuffer: ImageData,
  category: string
): Promise<string> {
  if (!HF_TOKEN) {
    throw new Error('HUGGINGFACE_TOKEN not configured');
  }

  try {
    const base64Frame = imageDataToBase64(frameBuffer);
    
    const prompt = `Analyze this ${category} job site image. Describe:
1. Visible damage or work needed
2. Estimated dimensions/quantities
3. Materials you can identify
Be concise and specific.`;

    const response = await fetch(HF_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {
          image: `data:image/jpeg;base64,${base64Frame}`,
          prompt: prompt,
        },
        parameters: {
          max_new_tokens: 500,
          temperature: 0.3,
        },
      }),
    });

    if (!response.ok) {
      if (response.status === 503) {
        // Model is loading
        const errorData = await response.json();
        throw new Error(`Model loading. Wait ${errorData.estimated_time || 30} seconds.`);
      }
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Hugging Face error: ${error.error || response.statusText}`);
    }

    const result = await response.json();
    return result[0]?.generated_text || result.generated_text || 'Analysis unavailable';
  } catch (error) {
    console.error('Frame analysis error:', error);
    throw error;
  }
}
```

**Note**: Hugging Face models may need to "wake up" on first request (30-60 seconds). Subsequent requests are faster.

---

## Model Comparison

| Model | Provider | Cost | Accuracy | Speed | Setup Difficulty |
|-------|----------|------|----------|-------|------------------|
| **GPT-4 Vision** | OpenAI | ~$0.01/img | ⭐⭐⭐⭐⭐ | Fast | Easy |
| **LLaVA (Groq)** | Groq | FREE | ⭐⭐⭐⭐ | Very Fast | Very Easy |
| **LLaVA (HF)** | Hugging Face | FREE | ⭐⭐⭐⭐ | Medium | Medium |
| **Qwen-VL** | Hugging Face | FREE | ⭐⭐⭐ | Medium | Medium |
| **MiniCPM-V-2** | Hugging Face | FREE | ⭐⭐⭐ | Fast | Medium |

---

## 🚀 RECOMMENDED: Use Groq LLaVA

**Why?**
- ✅ FREE forever
- ✅ Super easy setup (just API key)
- ✅ Fast inference
- ✅ Great accuracy for construction
- ✅ No model loading delays
- ✅ Better than Hugging Face for production

### Quick Switch to Groq LLaVA

1. You already have Groq API key (for Whisper)
2. Update `analyzeFrame` function in `src/lib/video-ai-analysis.ts`
3. Replace Hugging Face code with Groq LLaVA code (see Option 1 above)
4. Remove `VITE_HUGGINGFACE_TOKEN` from `.env` (not needed)
5. Done!

---

## Implementation Example

Here's the complete Groq LLaVA implementation:

```typescript
// src/lib/video-ai-analysis.ts

// Groq API for LLaVA vision analysis (FREE)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const GROQ_LLAVA_URL = 'https://api.groq.com/openai/v1/chat/completions';

export async function analyzeFrame(
  frameBuffer: ImageData,
  category: string
): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured. Set VITE_GROQ_API_KEY in your .env file.');
  }

  try {
    const base64Frame = imageDataToBase64(frameBuffer);
    
    const prompt = `You are an expert construction estimator analyzing a ${category} job site. 

Analyze this image and provide:
1. **Visible Issues**: What damage, wear, or work is needed? Be specific.
2. **Dimensions**: Estimate size/area if visible
3. **Materials**: What materials are visible?
4. **Urgency**: emergency/urgent/normal
5. **Complexity**: simple/moderate/complex

Be concise, professional, and specific.`;

    const response = await fetch(GROQ_LLAVA_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llava-7b-8192', // Groq's LLaVA model
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Frame}`,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Groq API error: ${error.error?.message || response.statusText}`);
    }

    const result = await response.json();
    return result.choices[0]?.message?.content || 'Analysis unavailable';
  } catch (error) {
    console.error('Frame analysis error:', error);
    throw error;
  }
}
```

---

## Environment Variables

```bash
# Required
VITE_GROQ_API_KEY=gsk_your_key_here  # For Whisper + LLaVA

# Optional (if using OpenAI instead)
# VITE_OPENAI_API_KEY=sk_your_key_here

# Not needed if using Groq
# VITE_HUGGINGFACE_TOKEN=your_token_here
```

---

## Testing

1. Upload a video with job site footage
2. Check browser console for analysis results
3. Verify frames are being analyzed
4. Check that duplicate frames are skipped

---

## Troubleshooting

### "Groq API error"
- Verify API key is correct
- Check Groq dashboard for rate limits
- Ensure key starts with `gsk_`

### "Analysis unavailable"
- Check network connection
- Verify image is being encoded correctly
- Check Groq API status

### Model not working
- Try GPT-4 Vision (more reliable)
- Or use Groq LLaVA (easier than Hugging Face)

---

## Summary

**Best Choice: Groq LLaVA**
- FREE
- Easy setup
- Fast
- Good accuracy
- No Hugging Face complexity

**Premium Choice: GPT-4 Vision**
- Best accuracy
- ~$0.01 per image
- Very reliable

**Avoid: Hugging Face** (unless you really need it)
- Complex setup
- Model loading delays
- Inconsistent availability

---

## Next Steps

1. **Use Groq LLaVA** (recommended):
   - Update `analyzeFrame` function with Groq code above
   - You already have the API key!
   - Remove Hugging Face token requirement

2. **Or use GPT-4 Vision** (best accuracy):
   - Get OpenAI API key
   - Update `analyzeFrame` function with OpenAI code
   - Add `VITE_OPENAI_API_KEY` to `.env`

3. **Test it**:
   - Upload a video
   - Check console for analysis results
   - Verify it's working

That's it! 🎉

