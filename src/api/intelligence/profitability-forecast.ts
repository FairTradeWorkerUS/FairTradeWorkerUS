import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface ProfitabilityForecastRequest {
  contractorId: string;
  forecastMonths?: number;
  currentJobs?: Array<{
    id: string;
    estimatedRevenue: number;
    estimatedCost: number;
    startDate: string;
    endDate: string;
  }>;
}

export interface ProfitabilityForecastResponse {
  currentProfitability: number; // percentage
  forecast: Array<{
    month: string;
    projectedRevenue: number;
    projectedCosts: number;
    projectedProfit: number;
    margin: number;
  }>;
  trends: {
    revenue: 'increasing' | 'stable' | 'decreasing';
    profitability: 'improving' | 'stable' | 'declining';
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function profitabilityForecastAPI(
  request: ProfitabilityForecastRequest,
  apiKeyId: string
): Promise<APIResponse<ProfitabilityForecastResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('profitability_forecast');

    const prompt = `You are an expert financial analyst specializing in contractor profitability forecasting and business performance.

LEARNING CONTEXT:
- Total profitability forecasts: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Forecast profitability:

CONTRACTOR ID: ${request.contractorId}
${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '6 months'}
${request.currentJobs && request.currentJobs.length > 0 ? `CURRENT JOBS: ${JSON.stringify(request.currentJobs)}` : ''}

Project revenue, costs, profit margins, and identify trends for the forecast period.

Respond with valid JSON in this exact format:
{
  "currentProfitability": 22.5,
  "forecast": [
    {
      "month": "2026-01",
      "projectedRevenue": 45000,
      "projectedCosts": 35000,
      "projectedProfit": 10000,
      "margin": 22.2
    }
  ],
  "trends": {
    "revenue": "increasing",
    "profitability": "improving"
  },
  "recommendations": [
    "Profitability trending upward - maintain current operations",
    "Consider expanding capacity to capture additional revenue"
  ],
  "confidenceScore": 83
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const forecast: ProfitabilityForecastResponse = JSON.parse(response);

    forecast.confidenceScore = Math.min(100, forecast.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'profitability_forecast',
      timestamp: new Date(),
      prediction: forecast,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'profitability_forecast', responseTime, 200, {
      contractorId: request.contractorId,
      forecastMonths: request.forecastMonths
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      forecast,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: forecast.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'profitability_forecast', responseTime, 500);

    return createAPIResponse<ProfitabilityForecastResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to forecast profitability',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

