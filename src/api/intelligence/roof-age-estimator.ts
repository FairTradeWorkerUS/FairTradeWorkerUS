import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface RoofAgeEstimatorRequest {
  images: string[];
  roofType?: string;
  location?: { zipCode: string; state: string };
  visibleDamage?: string[];
}

export interface RoofAgeEstimatorResponse {
  estimatedAge: number;
  ageRange: { min: number; max: number };
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  remainingLifespan: { min: number; max: number; unit: 'years' };
  replacementUrgency: 'not-needed' | 'planning' | 'soon' | 'urgent' | 'immediate';
  factors: Array<{
    factor: string;
    impact: string;
  }>;
  recommendations: string[];
  confidenceScore: number;
}

export async function roofAgeEstimatorAPI(
  request: RoofAgeEstimatorRequest,
  apiKeyId: string
): Promise<APIResponse<RoofAgeEstimatorResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('roof_age_estimator');

    const prompt = `You are an expert roofing inspector specializing in age estimation and condition assessment.

LEARNING CONTEXT:
- Total roof age analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Estimate roof age and condition:

${request.images && request.images.length > 0 ? `IMAGES: ${request.images.length} provided` : ''}
${request.roofType ? `ROOF TYPE: ${request.roofType}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}
${request.visibleDamage && request.visibleDamage.length > 0 ? `VISIBLE DAMAGE: ${request.visibleDamage.join(', ')}` : ''}

Analyze roof condition, estimate age, remaining lifespan, and replacement urgency based on visible signs of wear, damage, and material type.

Respond with valid JSON in this exact format:
{
  "estimatedAge": 12,
  "ageRange": {
    "min": 10,
    "max": 15
  },
  "condition": "fair",
  "remainingLifespan": {
    "min": 3,
    "max": 8,
    "unit": "years"
  },
  "replacementUrgency": "planning",
  "factors": [
    {
      "factor": "Curling shingles",
      "impact": "Indicates age-related deterioration"
    }
  ],
  "recommendations": [
    "Plan for replacement within 3-5 years",
    "Consider preventive maintenance to extend lifespan"
  ],
  "confidenceScore": 85
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const estimate: RoofAgeEstimatorResponse = JSON.parse(response);

    estimate.confidenceScore = Math.min(100, estimate.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'roof_age_estimator',
      timestamp: new Date(),
      prediction: estimate,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'roof_age_estimator', responseTime, 200, {
      roofType: request.roofType,
      hasImages: !!(request.images && request.images.length > 0)
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      estimate,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: estimate.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'roof_age_estimator', responseTime, 500);

    return createAPIResponse<RoofAgeEstimatorResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to estimate roof age',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

