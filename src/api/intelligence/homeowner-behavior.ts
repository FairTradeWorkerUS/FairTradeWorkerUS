import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface HomeownerBehaviorRequest {
  homeownerId?: string;
  previousInteractions?: Array<{
    type: string;
    outcome: string;
    date: string;
  }>;
  propertyType?: string;
  location?: { zipCode: string; state: string };
}

export interface HomeownerBehaviorResponse {
  behaviorProfile: {
    responsiveness: 'low' | 'medium' | 'high';
    priceSensitivity: 'low' | 'medium' | 'high';
    decisionSpeed: 'slow' | 'moderate' | 'fast';
    communicationPreference: 'text' | 'phone' | 'email' | 'in-person';
  };
  predictions: {
    likelyToAccept: number;
    responseTime: { min: number; max: number; unit: 'hours' };
    negotiationStyle: 'price-focused' | 'quality-focused' | 'speed-focused' | 'balanced';
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function homeownerBehaviorAPI(
  request: HomeownerBehaviorRequest,
  apiKeyId: string
): Promise<APIResponse<HomeownerBehaviorResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('homeowner_behavior');

    const prompt = `You are an expert behavioral analyst specializing in homeowner decision-making patterns and preferences.

LEARNING CONTEXT:
- Total behavior analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze homeowner behavior:

${request.homeownerId ? `HOMEOWNER ID: ${request.homeownerId}` : ''}
${request.previousInteractions && request.previousInteractions.length > 0 ? `PREVIOUS INTERACTIONS: ${JSON.stringify(request.previousInteractions)}` : ''}
${request.propertyType ? `PROPERTY TYPE: ${request.propertyType}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Predict homeowner behavior patterns, responsiveness, decision-making style, and communication preferences.

Respond with valid JSON in this exact format:
{
  "behaviorProfile": {
    "responsiveness": "high",
    "priceSensitivity": "medium",
    "decisionSpeed": "moderate",
    "communicationPreference": "text"
  },
  "predictions": {
    "likelyToAccept": 0.78,
    "responseTime": {
      "min": 2,
      "max": 8,
      "unit": "hours"
    },
    "negotiationStyle": "quality-focused"
  },
  "recommendations": [
    "Emphasize quality and craftsmanship in proposal",
    "Use text messaging for initial contact"
  ],
  "confidenceScore": 81
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const behavior: HomeownerBehaviorResponse = JSON.parse(response);

    behavior.confidenceScore = Math.min(100, behavior.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'homeowner_behavior',
      timestamp: new Date(),
      prediction: behavior,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'homeowner_behavior', responseTime, 200, {
      hasHistory: !!(request.previousInteractions && request.previousInteractions.length > 0)
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      behavior,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: behavior.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'homeowner_behavior', responseTime, 500);

    return createAPIResponse<HomeownerBehaviorResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze homeowner behavior',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

