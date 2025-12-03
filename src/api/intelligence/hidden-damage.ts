import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface HiddenDamageRequest {
  visibleDamage: string;
  propertyType: string;
  propertyAge: number;
  location: { zipCode: string; state: string };
  recentEvents?: string[]; // e.g., "storm", "flood", "fire"
}

export interface HiddenDamageResponse {
  hiddenDamageRisk: number; // 0-1
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  likelyHiddenIssues: Array<{
    type: string;
    probability: number;
    estimatedCost: { min: number; max: number };
    location: string;
  }>;
  recommendations: string[];
  inspectionPriority: 'low' | 'medium' | 'high' | 'urgent';
  confidenceScore: number;
}

export async function hiddenDamageAPI(
  request: HiddenDamageRequest,
  apiKeyId: string
): Promise<APIResponse<HiddenDamageResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('hidden_damage');

    const prompt = `You are an expert property inspector specializing in identifying hidden damage and underlying structural issues.

LEARNING CONTEXT:
- Total hidden damage analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Predict hidden damage:

VISIBLE DAMAGE: ${request.visibleDamage}
PROPERTY TYPE: ${request.propertyType}
PROPERTY AGE: ${request.propertyAge} years
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.recentEvents && request.recentEvents.length > 0 ? `RECENT EVENTS: ${request.recentEvents.join(', ')}` : ''}

Assess risk of hidden damage, identify likely hidden issues, and recommend inspection priorities.

Respond with valid JSON in this exact format:
{
  "hiddenDamageRisk": 0.65,
  "riskLevel": "high",
  "likelyHiddenIssues": [
    {
      "type": "Water damage behind walls",
      "probability": 0.72,
      "estimatedCost": {
        "min": 2500,
        "max": 6500
      },
      "location": "Interior walls adjacent to visible damage"
    }
  ],
  "recommendations": [
    "Conduct thorough moisture inspection",
    "Check for mold growth in hidden areas"
  ],
  "inspectionPriority": "high",
  "confidenceScore": 83
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const damage: HiddenDamageResponse = JSON.parse(response);

    damage.confidenceScore = Math.min(100, damage.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'hidden_damage',
      timestamp: new Date(),
      prediction: damage,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'hidden_damage', responseTime, 200, {
      location: request.location,
      riskLevel: damage.riskLevel
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      damage,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: damage.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'hidden_damage', responseTime, 500);

    return createAPIResponse<HiddenDamageResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to predict hidden damage',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

