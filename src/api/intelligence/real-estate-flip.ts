import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface RealEstateFlipRequest {
  propertyAddress: { street: string; city: string; state: string; zipCode: string };
  purchasePrice: number;
  estimatedRenovationCost: number;
  renovationScope: string[];
  currentCondition: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface RealEstateFlipResponse {
  projectedSalePrice: { min: number; max: number };
  totalInvestment: number;
  projectedProfit: { min: number; max: number };
  roi: number; // percentage
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
  confidenceScore: number;
}

export async function realEstateFlipAPI(
  request: RealEstateFlipRequest,
  apiKeyId: string
): Promise<APIResponse<RealEstateFlipResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('real_estate_flip');

    const prompt = `You are an expert real estate investment analyst specializing in house flipping profitability analysis.

LEARNING CONTEXT:
- Total flip analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze flip potential:

PROPERTY: ${request.propertyAddress.street}, ${request.propertyAddress.city}, ${request.propertyAddress.state} ${request.propertyAddress.zipCode}
PURCHASE PRICE: $${request.purchasePrice}
ESTIMATED RENOVATION COST: $${request.estimatedRenovationCost}
RENOVATION SCOPE: ${request.renovationScope.join(', ')}
CURRENT CONDITION: ${request.currentCondition}

Calculate projected sale price, profit, ROI, and assess risk level.

Respond with valid JSON in this exact format:
{
  "projectedSalePrice": {
    "min": 285000,
    "max": 320000
  },
  "totalInvestment": 245000,
  "projectedProfit": {
    "min": 40000,
    "max": 75000
  },
  "roi": 16.3,
  "riskLevel": "medium",
  "recommendations": [
    "Good flip opportunity with moderate risk",
    "Consider market timing and holding costs"
  ],
  "confidenceScore": 82
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const flip: RealEstateFlipResponse = JSON.parse(response);

    flip.confidenceScore = Math.min(100, flip.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'real_estate_flip',
      timestamp: new Date(),
      prediction: flip,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'real_estate_flip', responseTime, 200, {
      location: request.propertyAddress.state,
      riskLevel: flip.riskLevel
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      flip,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: flip.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'real_estate_flip', responseTime, 500);

    return createAPIResponse<RealEstateFlipResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze real estate flip',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

