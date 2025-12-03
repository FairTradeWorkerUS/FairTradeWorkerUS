import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface DamageDetectionRequest {
  images: string[];
  videoUrl?: string;
  description?: string;
  propertyType?: string;
  location?: { zipCode: string; state: string };
}

export interface DamageDetectionResponse {
  detectedDamage: Array<{
    type: string;
    severity: 'minor' | 'moderate' | 'severe' | 'critical';
    location: string;
    estimatedRepairCost: { min: number; max: number };
    urgency: 'low' | 'medium' | 'high' | 'emergency';
    confidence: number;
  }>;
  totalEstimatedCost: { min: number; max: number };
  recommendations: string[];
  requiresInspection: boolean;
  confidenceScore: number;
}

export async function damageDetectionAPI(
  request: DamageDetectionRequest,
  apiKeyId: string
): Promise<APIResponse<DamageDetectionResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('damage_detection');

    const prompt = `You are an expert damage assessment specialist analyzing property damage from images and videos.

LEARNING CONTEXT:
- Total damage analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze damage from provided media:

${request.images && request.images.length > 0 ? `IMAGES: ${request.images.length} provided` : ''}
${request.videoUrl ? `VIDEO URL: ${request.videoUrl}` : ''}
${request.description ? `DESCRIPTION: ${request.description}` : ''}
${request.propertyType ? `PROPERTY TYPE: ${request.propertyType}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Identify all types of damage, assess severity, estimate repair costs, and determine urgency.

Respond with valid JSON in this exact format:
{
  "detectedDamage": [
    {
      "type": "Roof shingle damage",
      "severity": "severe",
      "location": "North side, upper section",
      "estimatedRepairCost": {
        "min": 3500,
        "max": 6500
      },
      "urgency": "high",
      "confidence": 0.92
    }
  ],
  "totalEstimatedCost": {
    "min": 3500,
    "max": 6500
  },
  "recommendations": [
    "Immediate tarping recommended to prevent water damage",
    "Full roof inspection by licensed contractor"
  ],
  "requiresInspection": true,
  "confidenceScore": 89
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const detection: DamageDetectionResponse = JSON.parse(response);

    detection.confidenceScore = Math.min(100, detection.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'damage_detection',
      timestamp: new Date(),
      prediction: detection,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'damage_detection', responseTime, 200, {
      hasImages: !!(request.images && request.images.length > 0),
      hasVideo: !!request.videoUrl
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      detection,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: detection.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'damage_detection', responseTime, 500);

    return createAPIResponse<DamageDetectionResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to detect damage',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

