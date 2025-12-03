import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface SeasonalDemandRequest {
  location: { zipCode: string; state: string };
  serviceCategory?: string;
  forecastMonths?: number;
}

export interface SeasonalDemandResponse {
  currentDemand: number; // 0-1 scale
  forecast: Array<{
    month: string;
    demandLevel: number;
    trend: 'increasing' | 'stable' | 'decreasing';
    peakPeriod: boolean;
  }>;
  peakMonths: string[];
  lowMonths: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function seasonalDemandAPI(
  request: SeasonalDemandRequest,
  apiKeyId: string
): Promise<APIResponse<SeasonalDemandResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('seasonal_demand');

    const prompt = `You are an expert seasonal demand analyst specializing in home services demand patterns and seasonal trends.

LEARNING CONTEXT:
- Total seasonal analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Forecast seasonal demand:

LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.serviceCategory ? `SERVICE CATEGORY: ${request.serviceCategory}` : 'All services'}
${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '12 months'}

Predict seasonal demand patterns, identify peak and low periods, and provide strategic recommendations.

Respond with valid JSON in this exact format:
{
  "currentDemand": 0.65,
  "forecast": [
    {
      "month": "2026-03",
      "demandLevel": 0.85,
      "trend": "increasing",
      "peakPeriod": true
    }
  ],
  "peakMonths": ["March", "April", "May"],
  "lowMonths": ["December", "January"],
  "recommendations": [
    "Prepare for peak season in Q2",
    "Consider marketing push before peak months"
  ],
  "confidenceScore": 88
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const demand: SeasonalDemandResponse = JSON.parse(response);

    demand.confidenceScore = Math.min(100, demand.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'seasonal_demand',
      timestamp: new Date(),
      prediction: demand,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'seasonal_demand', responseTime, 200, {
      location: request.location,
      serviceCategory: request.serviceCategory
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      demand,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: demand.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'seasonal_demand', responseTime, 500);

    return createAPIResponse<SeasonalDemandResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to forecast seasonal demand',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

