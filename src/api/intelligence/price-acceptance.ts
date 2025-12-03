import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface PriceAcceptanceRequest {
  jobId: string;
  proposedPrice: number;
  homeownerId?: string;
  homeownerHistory?: {
    previousJobs: number;
    averageAcceptedPrice: number;
    priceSensitivity: 'low' | 'medium' | 'high';
  };
}

export interface PriceAcceptanceResponse {
  acceptanceProbability: number; // 0-1
  probabilityPercentage: number; // 0-100
  pricePosition: 'below-expectation' | 'within-range' | 'above-expectation';
  optimalPriceRange: { min: number; max: number };
  recommendations: string[];
  confidenceScore: number;
}

export async function priceAcceptanceAPI(
  request: PriceAcceptanceRequest,
  apiKeyId: string
): Promise<APIResponse<PriceAcceptanceResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('price_acceptance');

    const prompt = `You are an expert pricing psychologist specializing in predicting homeowner price acceptance.

LEARNING CONTEXT:
- Total acceptance predictions: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Predict price acceptance:

JOB ID: ${request.jobId}
PROPOSED PRICE: $${request.proposedPrice}
${request.homeownerId ? `HOMEOWNER ID: ${request.homeownerId}` : ''}
${request.homeownerHistory ? `HOMEOWNER HISTORY: ${JSON.stringify(request.homeownerHistory)}` : ''}

Calculate probability of price acceptance, optimal price range, and recommendations.

Respond with valid JSON in this exact format:
{
  "acceptanceProbability": 0.72,
  "probabilityPercentage": 72,
  "pricePosition": "within-range",
  "optimalPriceRange": {
    "min": 11500,
    "max": 13000
  },
  "recommendations": [
    "Price is well-positioned for acceptance",
    "Consider highlighting value proposition"
  ],
  "confidenceScore": 83
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const acceptance: PriceAcceptanceResponse = JSON.parse(response);

    acceptance.confidenceScore = Math.min(100, acceptance.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'price_acceptance',
      timestamp: new Date(),
      prediction: acceptance,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'price_acceptance', responseTime, 200, {
      jobId: request.jobId,
      proposedPrice: request.proposedPrice
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      acceptance,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: acceptance.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'price_acceptance', responseTime, 500);

    return createAPIResponse<PriceAcceptanceResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to predict price acceptance',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

