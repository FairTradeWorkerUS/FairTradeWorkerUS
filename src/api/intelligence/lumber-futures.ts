import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface LumberFuturesRequest {
  forecastMonths?: number;
  region?: string;
}

export interface LumberFuturesResponse {
  currentPrice: number;
  forecast: Array<{
    month: string;
    predictedPrice: number;
    confidence: number;
    trend: 'increasing' | 'stable' | 'decreasing';
  }>;
  recommendations: string[];
  buyNow: boolean;
  optimalPurchaseMonth?: string;
  confidenceScore: number;
}

export async function lumberFuturesAPI(
  request: LumberFuturesRequest,
  apiKeyId: string
): Promise<APIResponse<LumberFuturesResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('lumber_futures');

    const prompt = `You are an expert commodity futures analyst specializing in lumber and construction material pricing.

LEARNING CONTEXT:
- Total lumber forecasts: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Forecast lumber futures:

${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '12 months'}
${request.region ? `REGION: ${request.region}` : ''}

Predict lumber price trends, optimal purchase timing, and provide buy/wait recommendations.

Respond with valid JSON in this exact format:
{
  "currentPrice": 485.50,
  "forecast": [
    {
      "month": "2026-02",
      "predictedPrice": 495.00,
      "confidence": 0.82,
      "trend": "increasing"
    }
  ],
  "recommendations": [
    "Buy now - prices expected to rise 5% over next 3 months"
  ],
  "buyNow": true,
  "optimalPurchaseMonth": "2026-01",
  "confidenceScore": 79
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const futures: LumberFuturesResponse = JSON.parse(response);

    futures.confidenceScore = Math.min(100, futures.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'lumber_futures',
      timestamp: new Date(),
      prediction: futures,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'lumber_futures', responseTime, 200, {
      forecastMonths: request.forecastMonths
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      futures,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: futures.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'lumber_futures', responseTime, 500);

    return createAPIResponse<LumberFuturesResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to forecast lumber futures',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

