import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface DynamicPricingRequest {
  jobId: string;
  basePrice: number;
  marketConditions: 'low-demand' | 'normal' | 'high-demand' | 'surge';
  competitorPrices?: number[];
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  contractorCapacity?: number; // 0-1, utilization rate
}

export interface DynamicPricingResponse {
  recommendedPrice: number;
  priceAdjustment: number; // percentage change from base
  adjustmentReason: string;
  marketPosition: 'below-market' | 'market-rate' | 'premium';
  expectedWinProbability: number;
  recommendations: string[];
  confidenceScore: number;
}

export async function dynamicPricingAPI(
  request: DynamicPricingRequest,
  apiKeyId: string
): Promise<APIResponse<DynamicPricingResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('dynamic_pricing');

    const prompt = `You are an expert dynamic pricing strategist for home services, adjusting prices in real-time based on market conditions.

LEARNING CONTEXT:
- Total pricing adjustments: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Calculate dynamic price adjustment:

JOB ID: ${request.jobId}
BASE PRICE: $${request.basePrice}
MARKET CONDITIONS: ${request.marketConditions}
${request.competitorPrices && request.competitorPrices.length > 0 ? `COMPETITOR PRICES: $${request.competitorPrices.join(', $')}` : ''}
URGENCY: ${request.urgency}
${request.contractorCapacity !== undefined ? `CONTRACTOR CAPACITY: ${(request.contractorCapacity * 100).toFixed(0)}%` : ''}

Adjust price dynamically based on demand, competition, urgency, and capacity to maximize revenue and win probability.

Respond with valid JSON in this exact format:
{
  "recommendedPrice": 13250,
  "priceAdjustment": 6.0,
  "adjustmentReason": "High demand surge with limited contractor capacity",
  "marketPosition": "premium",
  "expectedWinProbability": 0.68,
  "recommendations": [
    "Increase price by 6% due to high demand",
    "Maintain premium positioning given capacity constraints"
  ],
  "confidenceScore": 86
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const pricing: DynamicPricingResponse = JSON.parse(response);

    pricing.confidenceScore = Math.min(100, pricing.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'dynamic_pricing',
      timestamp: new Date(),
      prediction: pricing,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'dynamic_pricing', responseTime, 200, {
      jobId: request.jobId,
      marketConditions: request.marketConditions
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      pricing,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: pricing.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'dynamic_pricing', responseTime, 500);

    return createAPIResponse<DynamicPricingResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to calculate dynamic pricing',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

