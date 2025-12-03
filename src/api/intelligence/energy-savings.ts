import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface EnergySavingsRequest {
  projectType: string;
  currentSystem?: string;
  proposedSystem?: string;
  propertySize: number; // square feet
  location: { zipCode: string; state: string };
  currentEnergyCost?: number; // monthly
}

export interface EnergySavingsResponse {
  estimatedSavings: {
    monthly: number;
    annual: number;
    lifetime: number; // 20 years
  };
  paybackPeriod: { min: number; max: number; unit: 'years' };
  roi: number; // percentage
  recommendations: string[];
  confidenceScore: number;
}

export async function energySavingsAPI(
  request: EnergySavingsRequest,
  apiKeyId: string
): Promise<APIResponse<EnergySavingsResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('energy_savings');

    const prompt = `You are an expert energy efficiency analyst specializing in home energy savings and ROI calculations.

LEARNING CONTEXT:
- Total energy analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Calculate energy savings:

PROJECT TYPE: ${request.projectType}
${request.currentSystem ? `CURRENT SYSTEM: ${request.currentSystem}` : ''}
${request.proposedSystem ? `PROPOSED SYSTEM: ${request.proposedSystem}` : ''}
PROPERTY SIZE: ${request.propertySize} sq ft
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.currentEnergyCost ? `CURRENT ENERGY COST: $${request.currentEnergyCost}/month` : ''}

Calculate energy savings, payback period, and ROI for energy efficiency improvements.

Respond with valid JSON in this exact format:
{
  "estimatedSavings": {
    "monthly": 125,
    "annual": 1500,
    "lifetime": 30000
  },
  "paybackPeriod": {
    "min": 3.5,
    "max": 5.0,
    "unit": "years"
  },
  "roi": 285.5,
  "recommendations": [
    "Excellent ROI - proceed with project",
    "Consider financing options for immediate implementation"
  ],
  "confidenceScore": 86
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const savings: EnergySavingsResponse = JSON.parse(response);

    savings.confidenceScore = Math.min(100, savings.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'energy_savings',
      timestamp: new Date(),
      prediction: savings,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'energy_savings', responseTime, 200, {
      projectType: request.projectType,
      location: request.location
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      savings,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: savings.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'energy_savings', responseTime, 500);

    return createAPIResponse<EnergySavingsResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to calculate energy savings',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

