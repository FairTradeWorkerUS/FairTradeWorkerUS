import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface LaborForecastRequest {
  location: { zipCode: string; state: string };
  trade?: string;
  forecastMonths?: number;
}

export interface LaborForecastResponse {
  currentAvailability: number; // 0-1 scale
  forecast: Array<{
    month: string;
    availability: number;
    demand: number;
    shortageRisk: 'low' | 'medium' | 'high' | 'critical';
  }>;
  recommendations: string[];
  confidenceScore: number;
}

export async function laborForecastAPI(
  request: LaborForecastRequest,
  apiKeyId: string
): Promise<APIResponse<LaborForecastResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('labor_forecast');

    const prompt = `You are an expert labor market analyst specializing in construction trades availability forecasting.

LEARNING CONTEXT:
- Total labor forecasts: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Forecast labor availability:

LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.trade ? `TRADE: ${request.trade}` : 'All trades'}
${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '6 months'}

Predict labor availability, demand, and shortage risks for the specified time period.

Respond with valid JSON in this exact format:
{
  "currentAvailability": 0.75,
  "forecast": [
    {
      "month": "2026-01",
      "availability": 0.72,
      "demand": 0.85,
      "shortageRisk": "medium"
    }
  ],
  "recommendations": [
    "Plan ahead for Q1 2026 - expected labor shortage",
    "Consider pre-booking crews for peak season"
  ],
  "confidenceScore": 82
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const forecast: LaborForecastResponse = JSON.parse(response);

    forecast.confidenceScore = Math.min(100, forecast.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'labor_forecast',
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'labor_forecast', responseTime, 200, {
      location: request.location,
      trade: request.trade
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'labor_forecast', responseTime, 500);

    return createAPIResponse<LaborForecastResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to forecast labor availability',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

