import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface ContractorPerformanceRequest {
  contractorId: string;
  timeRange?: '30days' | '90days' | '1year' | 'all';
  categoryId?: string;
}

export interface ContractorPerformanceResponse {
  overallScore: number; // 0-100
  metrics: {
    completionRate: number;
    onTimeRate: number;
    qualityScore: number;
    customerSatisfaction: number;
    averageRating: number;
    responseTime: number; // hours
  };
  trends: {
    performance: 'improving' | 'stable' | 'declining';
    trendData: Array<{
      period: string;
      score: number;
    }>;
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function contractorPerformanceAPI(
  request: ContractorPerformanceRequest,
  apiKeyId: string
): Promise<APIResponse<ContractorPerformanceResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('contractor_performance');

    const prompt = `You are an expert contractor performance analyst evaluating contractor quality, reliability, and business metrics.

LEARNING CONTEXT:
- Total performance analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze contractor performance:

CONTRACTOR ID: ${request.contractorId}
TIME RANGE: ${request.timeRange || 'all'}
${request.categoryId ? `CATEGORY: ${request.categoryId}` : 'All categories'}

Evaluate overall performance, key metrics, trends, strengths, weaknesses, and provide actionable recommendations.

Respond with valid JSON in this exact format:
{
  "overallScore": 87,
  "metrics": {
    "completionRate": 0.96,
    "onTimeRate": 0.92,
    "qualityScore": 0.89,
    "customerSatisfaction": 0.94,
    "averageRating": 4.7,
    "responseTime": 2.5
  },
  "trends": {
    "performance": "improving",
    "trendData": [
      {
        "period": "2025-10",
        "score": 84
      },
      {
        "period": "2025-11",
        "score": 87
      }
    ]
  },
  "strengths": [
    "Excellent customer communication",
    "High completion rate"
  ],
  "weaknesses": [
    "Slightly slower response times during peak season"
  ],
  "recommendations": [
    "Consider adding team members to improve response times",
    "Maintain current quality standards"
  ],
  "confidenceScore": 91
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const performance: ContractorPerformanceResponse = JSON.parse(response);

    performance.confidenceScore = Math.min(100, performance.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'contractor_performance',
      timestamp: new Date(),
      prediction: performance,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'contractor_performance', responseTime, 200, {
      contractorId: request.contractorId,
      timeRange: request.timeRange
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      performance,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: performance.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'contractor_performance', responseTime, 500);

    return createAPIResponse<ContractorPerformanceResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze contractor performance',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

