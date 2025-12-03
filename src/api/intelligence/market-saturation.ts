import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface MarketSaturationRequest {
  location: { zipCode: string; state: string };
  serviceCategory?: string;
}

export interface MarketSaturationResponse {
  saturationLevel: 'undersaturated' | 'balanced' | 'saturated' | 'oversaturated';
  saturationScore: number; // 0-100
  metrics: {
    contractorCount: number;
    jobCount: number;
    competitionRatio: number;
    marketShare: number;
  };
  opportunities: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function marketSaturationAPI(
  request: MarketSaturationRequest,
  apiKeyId: string
): Promise<APIResponse<MarketSaturationResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('market_saturation');

    const prompt = `You are an expert market analyst specializing in home services market saturation analysis.

LEARNING CONTEXT:
- Total saturation analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze market saturation:

LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.serviceCategory ? `SERVICE CATEGORY: ${request.serviceCategory}` : 'All services'}

Assess market saturation level, competition density, and identify opportunities.

Respond with valid JSON in this exact format:
{
  "saturationLevel": "balanced",
  "saturationScore": 65,
  "metrics": {
    "contractorCount": 45,
    "jobCount": 120,
    "competitionRatio": 2.67,
    "marketShare": 0.15
  },
  "opportunities": [
    "Room for 2-3 more contractors",
    "Growing demand in roofing services"
  ],
  "recommendations": [
    "Market is balanced - good opportunity for entry",
    "Focus on quality differentiation"
  ],
  "confidenceScore": 86
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const saturation: MarketSaturationResponse = JSON.parse(response);

    saturation.confidenceScore = Math.min(100, saturation.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'market_saturation',
      timestamp: new Date(),
      prediction: saturation,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'market_saturation', responseTime, 200, {
      location: request.location,
      serviceCategory: request.serviceCategory
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      saturation,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: saturation.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'market_saturation', responseTime, 500);

    return createAPIResponse<MarketSaturationResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze market saturation',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

