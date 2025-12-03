import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface MacroTrendRequest {
  region?: string;
  serviceCategory?: string;
  forecastMonths?: number;
}

export interface MacroTrendResponse {
  trends: Array<{
    trend: string;
    direction: 'up' | 'down' | 'stable';
    impact: 'low' | 'medium' | 'high';
    timeframe: string;
  }>;
  marketOutlook: 'bullish' | 'neutral' | 'bearish';
  opportunities: string[];
  risks: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function macroTrendAPI(
  request: MacroTrendRequest,
  apiKeyId: string
): Promise<APIResponse<MacroTrendResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('macro_trend');

    const prompt = `You are an expert macro-economic analyst specializing in construction and home services industry trends.

LEARNING CONTEXT:
- Total trend analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze macro trends:

${request.region ? `REGION: ${request.region}` : 'National'}
${request.serviceCategory ? `SERVICE CATEGORY: ${request.serviceCategory}` : 'All services'}
${request.forecastMonths ? `FORECAST MONTHS: ${request.forecastMonths}` : '12 months'}

Identify major industry trends, market outlook, opportunities, and risks.

Respond with valid JSON in this exact format:
{
  "trends": [
    {
      "trend": "Increasing demand for energy-efficient upgrades",
      "direction": "up",
      "impact": "high",
      "timeframe": "Next 12 months"
    }
  ],
  "marketOutlook": "bullish",
  "opportunities": [
    "Growing demand in HVAC efficiency upgrades",
    "Expansion in solar installation services"
  ],
  "risks": [
    "Potential economic slowdown affecting discretionary spending",
    "Material cost volatility"
  ],
  "recommendations": [
    "Position for energy efficiency trend",
    "Diversify service offerings"
  ],
  "confidenceScore": 81
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const trends: MacroTrendResponse = JSON.parse(response);

    trends.confidenceScore = Math.min(100, trends.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'macro_trend',
      timestamp: new Date(),
      prediction: trends,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'macro_trend', responseTime, 200, {
      region: request.region,
      serviceCategory: request.serviceCategory
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      trends,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: trends.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'macro_trend', responseTime, 500);

    return createAPIResponse<MacroTrendResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze macro trends',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

