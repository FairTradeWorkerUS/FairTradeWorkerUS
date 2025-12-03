import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface InsuranceRiskRequest {
  propertyAddress: { street: string; city: string; state: string; zipCode: string };
  propertyType: string;
  age: number; // years
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  previousClaims?: number;
}

export interface InsuranceRiskResponse {
  riskLevel: 'low' | 'medium' | 'high' | 'very-high';
  riskScore: number; // 0-100
  factors: Array<{
    factor: string;
    impact: 'low' | 'medium' | 'high';
  }>;
  recommendations: string[];
  estimatedPremium: { min: number; max: number };
  confidenceScore: number;
}

export async function insuranceRiskAPI(
  request: InsuranceRiskRequest,
  apiKeyId: string
): Promise<APIResponse<InsuranceRiskResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('insurance_risk');

    const prompt = `You are an expert insurance risk analyst specializing in property insurance risk assessment.

LEARNING CONTEXT:
- Total risk analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Assess insurance risk:

PROPERTY: ${request.propertyAddress.street}, ${request.propertyAddress.city}, ${request.propertyAddress.state} ${request.propertyAddress.zipCode}
PROPERTY TYPE: ${request.propertyType}
AGE: ${request.age} years
CONDITION: ${request.condition}
${request.previousClaims !== undefined ? `PREVIOUS CLAIMS: ${request.previousClaims}` : ''}

Evaluate insurance risk level, identify risk factors, and estimate premium impact.

Respond with valid JSON in this exact format:
{
  "riskLevel": "medium",
  "riskScore": 55,
  "factors": [
    {
      "factor": "Property age",
      "impact": "medium"
    }
  ],
  "recommendations": [
    "Consider roof replacement to reduce risk",
    "Update electrical system for lower premiums"
  ],
  "estimatedPremium": {
    "min": 1200,
    "max": 1800
  },
  "confidenceScore": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const risk: InsuranceRiskResponse = JSON.parse(response);

    risk.confidenceScore = Math.min(100, risk.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'insurance_risk',
      timestamp: new Date(),
      prediction: risk,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'insurance_risk', responseTime, 200, {
      location: request.propertyAddress.state,
      riskLevel: risk.riskLevel
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      risk,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: risk.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'insurance_risk', responseTime, 500);

    return createAPIResponse<InsuranceRiskResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to assess insurance risk',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

