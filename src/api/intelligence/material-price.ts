import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface MaterialPriceRequest {
  materialCategory: string;
  specificMaterial?: string;
  location: { zipCode: string; state: string };
  quantity?: number;
  forecastMonths?: number;
}

export interface MaterialPriceResponse {
  currentPrice: number;
  priceHistory: Array<{
    date: string;
    price: number;
  }>;
  forecast: Array<{
    month: string;
    predictedPrice: number;
    confidence: number;
    trend: 'increasing' | 'stable' | 'decreasing';
  }>;
  recommendations: string[];
  buyNow: boolean;
  waitMonths?: number;
  confidenceScore: number;
}

export async function materialPriceAPI(
  request: MaterialPriceRequest,
  apiKeyId: string
): Promise<APIResponse<MaterialPriceResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('material_price');

    const prompt = `You are an expert materials cost analyst with deep knowledge of construction material pricing trends.

LEARNING CONTEXT:
- Total material analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze material pricing:

MATERIAL CATEGORY: ${request.materialCategory}
${request.specificMaterial ? `SPECIFIC MATERIAL: ${request.specificMaterial}` : ''}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.quantity ? `QUANTITY: ${request.quantity}` : ''}
${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '6 months'}

Provide current pricing, historical trends, and future price forecasts with buy/wait recommendations.

Respond with valid JSON in this exact format:
{
  "currentPrice": 45.50,
  "priceHistory": [
    {
      "date": "2025-10-01",
      "price": 42.00
    },
    {
      "date": "2025-11-01",
      "price": 44.00
    }
  ],
  "forecast": [
    {
      "month": "2026-01",
      "predictedPrice": 47.00,
      "confidence": 0.85,
      "trend": "increasing"
    }
  ],
  "recommendations": [
    "Buy now - prices expected to rise 5% over next 3 months"
  ],
  "buyNow": true,
  "confidenceScore": 87
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const pricing: MaterialPriceResponse = JSON.parse(response);

    pricing.confidenceScore = Math.min(100, pricing.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'material_price',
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'material_price', responseTime, 200, {
      materialCategory: request.materialCategory,
      location: request.location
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'material_price', responseTime, 500);

    return createAPIResponse<MaterialPriceResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze material pricing',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

