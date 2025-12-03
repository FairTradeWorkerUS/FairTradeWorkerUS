import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface VoiceQuoteRequest {
  audioUrl: string;
  transcript?: string;
  location?: { zipCode: string; state: string };
}

export interface VoiceQuoteResponse {
  quote: {
    jobTitle: string;
    description: string;
    estimatedCost: { min: number; max: number };
    laborHours: number;
    category: string;
  };
  transcript: string;
  confidenceScore: number;
}

export async function voiceQuoteAPI(
  request: VoiceQuoteRequest,
  apiKeyId: string
): Promise<APIResponse<VoiceQuoteResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('voice_quote');

    const prompt = `You are an expert estimator specializing in generating quotes from voice recordings and transcripts.

LEARNING CONTEXT:
- Total voice quotes: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Generate quote from voice:

AUDIO URL: ${request.audioUrl}
${request.transcript ? `TRANSCRIPT: ${request.transcript}` : 'Transcribe audio first'}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Analyze voice recording/transcript, extract job details, and generate comprehensive quote.

Respond with valid JSON in this exact format:
{
  "quote": {
    "jobTitle": "Kitchen Cabinet Installation",
    "description": "Install new kitchen cabinets, countertops, and backsplash",
    "estimatedCost": {
      "min": 8500,
      "max": 12500
    },
    "laborHours": 32,
    "category": "Interior & Finish"
  },
  "transcript": "I need new kitchen cabinets installed...",
  "confidenceScore": 81
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const quote: VoiceQuoteResponse = JSON.parse(response);

    quote.confidenceScore = Math.min(100, quote.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'voice_quote',
      timestamp: new Date(),
      prediction: quote,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'voice_quote', responseTime, 200, {
      hasAudio: !!request.audioUrl,
      hasTranscript: !!request.transcript
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      quote,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: quote.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'voice_quote', responseTime, 500);

    return createAPIResponse<VoiceQuoteResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to generate voice quote',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

