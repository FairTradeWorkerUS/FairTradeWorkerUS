import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface TerritoryValuationRequest {
  zipCodes: string[];
  serviceCategories?: string[];
}

export interface TerritoryValuationResponse {
  valuation: {
    total: number;
    monthlyRevenue: number;
    annualRevenue: number;
    growthRate: number;
  };
  marketMetrics: {
    totalJobs: number;
    averageJobValue: number;
    competitionLevel: 'low' | 'medium' | 'high';
    demandTrend: 'declining' | 'stable' | 'growing';
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function territoryValuationAPI(
  request: TerritoryValuationRequest,
  apiKeyId: string
): Promise<APIResponse<TerritoryValuationResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('territory_valuation');

    const prompt = `You are an expert territory valuation analyst specializing in home services market economics.

LEARNING CONTEXT:
- Total territory valuations: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Value territory:

ZIP CODES: ${request.zipCodes.join(', ')}
${request.serviceCategories && request.serviceCategories.length > 0 ? `SERVICE CATEGORIES: ${request.serviceCategories.join(', ')}` : 'All services'}

Calculate territory value, revenue potential, market metrics, and growth projections.

Respond with valid JSON in this exact format:
{
  "valuation": {
    "total": 250000,
    "monthlyRevenue": 12500,
    "annualRevenue": 150000,
    "growthRate": 0.15
  },
  "marketMetrics": {
    "totalJobs": 450,
    "averageJobValue": 8500,
    "competitionLevel": "medium",
    "demandTrend": "growing"
  },
  "recommendations": [
    "Strong growth territory with good revenue potential",
    "Consider investing in marketing to capture market share"
  ],
  "confidenceScore": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const valuation: TerritoryValuationResponse = JSON.parse(response);

    valuation.confidenceScore = Math.min(100, valuation.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'territory_valuation',
      timestamp: new Date(),
      prediction: valuation,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'territory_valuation', responseTime, 200, {
      zipCodeCount: request.zipCodes.length
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      valuation,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: valuation.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'territory_valuation', responseTime, 500);

    return createAPIResponse<TerritoryValuationResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to value territory',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

