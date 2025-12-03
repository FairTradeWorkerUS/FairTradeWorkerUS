/**
 * Video AI Analysis with Lightweight Models
 * Uses free/nearly-free models for cost-effective video processing
 */

// Groq API for Whisper transcription (FREE)
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';

// Groq API for LLaVA vision analysis (FREE - RECOMMENDED)
// Alternative: Hugging Face MiniCPM-V-2 (if you prefer)
const HF_TOKEN = import.meta.env.VITE_HUGGINGFACE_TOKEN || '';
const HF_API_URL = 'https://api-inference.huggingface.co/models/openbmb/MiniCPM-V-2';

// Groq LLaVA (better than Hugging Face - same API key as Whisper)
const GROQ_LLAVA_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * Extract audio from video file using Web Audio API
 * Note: This is a simplified version. For production, consider using FFmpeg.wasm
 */
export async function extractAudioFromVideo(videoFile: File): Promise<ArrayBuffer> {
  // For now, we'll use the video file directly for transcription
  // Groq Whisper can handle video files, so we can pass the video file
  // In a production setup, you might want to extract audio server-side
  return await videoFile.arrayBuffer();
}

/**
 * Transcribe audio/video using Groq Whisper (FREE)
 * Groq Whisper can handle video files directly
 */
export async function transcribeWithGroq(videoFile: File): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured. Set VITE_GROQ_API_KEY in your .env file.');
  }

  try {
    const formData = new FormData();
    formData.append('file', videoFile);
    formData.append('model', 'whisper-large-v3');

    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Groq API error: ${error.error?.message || response.statusText}`);
    }

    const result = await response.json();
    return result.text || '';
  } catch (error) {
    console.error('Groq transcription error:', error);
    throw error;
  }
}

/**
 * Calculate perceptual hash (pHash) for an image
 * Uses a simplified version for browser compatibility
 */
export async function calculatePerceptualHash(imageData: ImageData): Promise<string> {
  // Simplified pHash: resize to 8x8, convert to grayscale, calculate hash
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  canvas.width = 8;
  canvas.height = 8;
  
  // Create a temporary canvas to resize the image
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');
  if (!tempCtx) throw new Error('Canvas context not available');
  
  tempCanvas.width = imageData.width;
  tempCanvas.height = imageData.height;
  tempCtx.putImageData(imageData, 0, 0);
  
  // Draw resized image
  ctx.drawImage(tempCanvas, 0, 0, 8, 8);
  
  // Get pixel data and convert to grayscale
  const pixels = ctx.getImageData(0, 0, 8, 8).data;
  const grayscale: number[] = [];
  
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    grayscale.push(gray);
  }
  
  // Calculate average
  const avg = grayscale.reduce((a, b) => a + b, 0) / grayscale.length;
  
  // Create hash: 1 if pixel > avg, 0 otherwise
  const hash = grayscale.map(p => p > avg ? '1' : '0').join('');
  
  return hash;
}

/**
 * Calculate Hamming distance between two hashes
 */
function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return Infinity;
  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) distance++;
  }
  return distance;
}

/**
 * Extract frames from video with smart duplicate detection
 * Uses perceptual hashing to skip similar frames
 */
export async function extractFramesWithDeduplication(
  videoFile: File,
  maxFrames: number = 30,
  similarityThreshold: number = 5 // Hamming distance threshold
): Promise<Array<{ frame: ImageData; timestamp: number; hash: string }>> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    video.preload = 'metadata';
    video.muted = true;

    video.onloadedmetadata = async () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const duration = video.duration;
      const frameInterval = duration / maxFrames;
      const frames: Array<{ frame: ImageData; timestamp: number; hash: string }> = [];
      const hashes: string[] = [];

      try {
        for (let i = 0; i < maxFrames; i++) {
          const timestamp = (i * frameInterval) + (frameInterval / 2); // Sample from middle of interval
          
          await new Promise<void>((resolveSeek) => {
            video.currentTime = timestamp;
            
            video.onseeked = async () => {
              ctx.drawImage(video, 0, 0);
              const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              
              // Calculate perceptual hash
              const hash = await calculatePerceptualHash(imageData);
              
              // Check if this frame is similar to previous frames
              const isDuplicate = hashes.some(existingHash => 
                hammingDistance(hash, existingHash) < similarityThreshold
              );
              
              if (!isDuplicate) {
                frames.push({ frame: imageData, timestamp, hash });
                hashes.push(hash);
              }
              
              resolveSeek();
            };
          });
        }

        URL.revokeObjectURL(video.src);
        resolve(frames);
      } catch (error) {
        reject(error);
      }
    };

    video.onerror = () => {
      reject(new Error('Failed to load video'));
    };

    video.src = URL.createObjectURL(videoFile);
  });
}

/**
 * Convert ImageData to base64
 */
function imageDataToBase64(imageData: ImageData): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');
  
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  ctx.putImageData(imageData, 0, 0);
  
  return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
}

/**
 * Analyze frame using Groq LLaVA (FREE - RECOMMENDED)
 * Falls back to Hugging Face MiniCPM-V-2 if Groq fails
 */
export async function analyzeFrame(
  frameBuffer: ImageData,
  category: string
): Promise<string> {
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

  // Try Groq LLaVA first (RECOMMENDED - FREE & FAST)
  if (GROQ_API_KEY) {
    try {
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

      if (response.ok) {
        const result = await response.json();
        const analysis = result.choices[0]?.message?.content;
        if (analysis) {
          return analysis;
        }
      }
    } catch (error) {
      console.warn('Groq LLaVA failed, trying Hugging Face fallback:', error);
    }
  }

  // Fallback to Hugging Face MiniCPM-V-2
  if (!HF_TOKEN) {
    throw new Error('No AI model configured. Set VITE_GROQ_API_KEY (recommended) or VITE_HUGGINGFACE_TOKEN in your .env file.');
  }

  try {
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
      }),
    });

    if (!response.ok) {
      // Hugging Face may return 503 if model is loading
      if (response.status === 503) {
        const errorData = await response.json();
        throw new Error(`Model is loading. Please wait ${errorData.estimated_time || 10} seconds and try again.`);
      }
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Hugging Face API error: ${error.error || response.statusText}`);
    }

    const result = await response.json();
    // Handle different response formats
    if (Array.isArray(result) && result[0]) {
      return result[0].generated_text || result[0].text || 'Analysis unavailable';
    }
    return result.generated_text || result.text || 'Analysis unavailable';
  } catch (error) {
    console.error('Frame analysis error:', error);
    throw error;
  }
}

/**
 * Process video with AI analysis
 * Combines audio transcription and frame analysis
 */
export interface VideoAnalysisResult {
  transcription: string;
  frameAnalyses: Array<{ timestamp: number; analysis: string }>;
  summary: string;
  scope?: JobScope; // Aggregated scope (if generated)
}

/**
 * Job Scope structure
 */
export interface JobScope {
  summary: string;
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

/**
 * Aggregate scope from transcription and frame analyses
 * Uses Groq Llama 3.1 8B to generate structured job scope
 */
export async function aggregateScope(
  transcription: string,
  frameAnalyses: Array<{ timestamp: number; analysis: string }>,
  category: string,
  categoryTemplate?: { labor_rate: number; material_markup: number; buffer_pct: number },
  historicalScopes?: JobScope[]
): Promise<JobScope> {
  if (!GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY not configured. Set VITE_GROQ_API_KEY in your .env file.');
  }

  // Category-specific rate ranges (defaults)
  const categoryRates: Record<string, { low: number; high: number }> = {
    'Concrete': { low: 55, high: 95 },
    'Interior & Finish': { low: 35, high: 65 },
    'Plumbing': { low: 50, high: 100 },
    'Electrical': { low: 60, high: 120 },
    'HVAC': { low: 60, high: 120 },
    'Exterior & Lifestyle': { low: 40, high: 80 },
    'Structural': { low: 55, high: 95 },
    'Cleaning': { low: 25, high: 50 },
    'Handyman': { low: 35, high: 65 },
    'Pests': { low: 40, high: 70 },
  };

  const rateRange = categoryRates[category] || { low: 45, high: 75 };
  const laborRate = categoryTemplate?.labor_rate || (rateRange.low + rateRange.high) / 2;

  const prompt = `You are an expert contractor scoping ${category} jobs.

HOMEOWNER'S DESCRIPTION: "${transcription}"

VISUAL ANALYSIS:
${JSON.stringify(frameAnalyses.map(f => ({ time: `${f.timestamp.toFixed(1)}s`, analysis: f.analysis })), null, 2)}

${historicalScopes && historicalScopes.length > 0 ? `SIMILAR PAST SCOPES:\n${JSON.stringify(historicalScopes.slice(0, 3), null, 2)}\n` : ''}

CATEGORY TEMPLATE:
- Labor Rate: $${laborRate}/hr
- Material Markup: ${((categoryTemplate?.material_markup || 1.15) - 1) * 100}%
- Buffer: ${categoryTemplate?.buffer_pct || 10}%

Generate a detailed job scope in this exact JSON format (NO markdown, just valid JSON):

{
  "summary": "2-3 sentence job description",
  "tasks": [
    {
      "name": "Task name",
      "estimated_hours": 2.5,
      "materials": [
        {
          "item": "Material name",
          "quantity": 1,
          "unit": "each",
          "estimated_cost": 25.00
        }
      ]
    }
  ],
  "labor": {
    "estimated_hours": 8,
    "hourly_rate_range": {"low": ${rateRange.low}, "high": ${rateRange.high}}
  },
  "materials_total": 450,
  "labor_total_range": {"low": 360, "high": 600},
  "total_estimate_range": {"low": 810, "high": 1050},
  "notes": ["Important note 1", "Important note 2"],
  "service_tags": ["${category.toLowerCase()}", "specific-tag"]
}

IMPORTANT:
- Be specific and realistic with estimates
- Include all visible work from the video analysis
- Consider the homeowner's description
- Use appropriate material costs
- Ensure total_estimate_range = materials_total + labor_total_range`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`Groq API error: ${error.error?.message || response.statusText}`);
    }

    const result = await response.json();
    const content = result.choices[0]?.message?.content || '';

    // Extract JSON from response
    let scopeJson: JobScope;
    try {
      // Try to find JSON in the response
      const jsonStart = content.indexOf('{');
      const jsonEnd = content.lastIndexOf('}') + 1;
      if (jsonStart >= 0 && jsonEnd > jsonStart) {
        scopeJson = JSON.parse(content.substring(jsonStart, jsonEnd));
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse scope JSON:', parseError);
      console.error('Raw response:', content);
      throw new Error('Failed to parse scope from AI response');
    }

    // Validate and ensure all required fields
    if (!scopeJson.summary || !scopeJson.tasks || !scopeJson.labor) {
      throw new Error('Invalid scope structure from AI');
    }

    return scopeJson;
  } catch (error) {
    console.error('Scope aggregation error:', error);
    throw error;
  }
}

export async function analyzeVideoWithAI(
  videoFile: File,
  category: string = 'construction',
  onProgress?: (step: string, progress: number) => void,
  generateScope: boolean = true,
  categoryTemplate?: { labor_rate: number; material_markup: number; buffer_pct: number },
  historicalScopes?: JobScope[]
): Promise<VideoAnalysisResult> {
  try {
    // Step 1: Transcribe audio with Groq Whisper
    onProgress?.('Transcribing audio...', 10);
    console.log('Transcribing audio with Groq Whisper...');
    let transcription = '';
    try {
      transcription = await transcribeWithGroq(videoFile);
      onProgress?.('Audio transcribed', 30);
    } catch (error) {
      console.warn('Transcription failed, continuing without it:', error);
      transcription = 'Transcription unavailable';
    }

    // Step 2: Extract frames with deduplication
    onProgress?.('Extracting frames...', 40);
    console.log('Extracting frames with smart deduplication...');
    const frames = await extractFramesWithDeduplication(videoFile, 30, 5);
    console.log(`Extracted ${frames.length} unique frames (skipped ${30 - frames.length} duplicates)`);
    onProgress?.(`Extracted ${frames.length} unique frames`, 50);

    // Step 3: Analyze frames
    console.log('Analyzing frames...');
    const frameAnalyses: Array<{ timestamp: number; analysis: string }> = [];
    
    for (let i = 0; i < frames.length; i++) {
      const { frame, timestamp } = frames[i];
      const progress = 50 + (i / frames.length) * 30;
      onProgress?.(`Analyzing frame ${i + 1}/${frames.length}...`, progress);
      
      try {
        const analysis = await analyzeFrame(frame, category);
        frameAnalyses.push({ timestamp, analysis });
      } catch (error) {
        console.error(`Error analyzing frame at ${timestamp}s:`, error);
        frameAnalyses.push({ timestamp, analysis: 'Analysis unavailable' });
      }
    }

    onProgress?.('Aggregating scope...', 85);

    // Step 4: Aggregate scope (if requested)
    let scope: JobScope | undefined;
    if (generateScope && transcription && frameAnalyses.length > 0) {
      try {
        scope = await aggregateScope(transcription, frameAnalyses, category, categoryTemplate, historicalScopes);
        console.log('Scope aggregated successfully');
      } catch (error) {
        console.error('Scope aggregation failed:', error);
        // Continue without scope
      }
    }

    onProgress?.('Analysis complete', 100);

    // Step 5: Generate summary
    const summary = `Video Analysis Summary:
- Audio Transcription: ${transcription.substring(0, 200)}${transcription.length > 200 ? '...' : ''}
- Frames Analyzed: ${frameAnalyses.length} (${30 - frames.length} duplicates skipped)
- Key Observations: ${frameAnalyses.slice(0, 3).map(f => f.analysis).join('; ')}
${scope ? `- Estimated Cost: $${scope.total_estimate_range.low} - $${scope.total_estimate_range.high}` : ''}`;

    return {
      transcription,
      frameAnalyses,
      summary,
      scope,
    };
  } catch (error) {
    console.error('Video AI analysis error:', error);
    throw error;
  }
}

