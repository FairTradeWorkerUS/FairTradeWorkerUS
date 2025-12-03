import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface ChangeOrderRequest {
  jobId: string;
  requestedChange: string;
  estimatedAdditionalCost: number;
  estimatedAdditionalTime: number; // days
  reason?: string;
}

export interface ChangeOrderResponse {
  recommendation: 'approve' | 'negotiate' | 'reject';
  riskAssessment: {
    scopeCreepRisk: 'low' | 'medium' | 'high';
    costImpact: number; // percentage
    timelineImpact: number; // percentage
  };
  pricingRecommendation: {
    suggestedPrice: number;
    markup: number; // percentage
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function changeOrderAPI(
  request: ChangeOrderRequest,
  apiKeyId: string
): Promise<APIResponse<ChangeOrderResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('change_order');

    const prompt = `You are an expert change order analyst specializing in evaluating and pricing project modifications.

LEARNING CONTEXT:
- Total change order analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze change order:

JOB ID: ${request.jobId}
REQUESTED CHANGE: ${request.requestedChange}
ESTIMATED ADDITIONAL COST: $${request.estimatedAdditionalCost}
ESTIMATED ADDITIONAL TIME: ${request.estimatedAdditionalTime} days
${request.reason ? `REASON: ${request.reason}` : ''}

Evaluate change order, assess risks, recommend pricing, and provide approval guidance.

Respond with valid JSON in this exact format:
{
  "recommendation": "approve",
  "riskAssessment": {
    "scopeCreepRisk": "low",
    "costImpact": 8.5,
    "timelineImpact": 12.0
  },
  "pricingRecommendation": {
    "suggestedPrice": 2750,
    "markup": 15.0
  },
  "recommendations": [
    "Approve with 15% markup for overhead and profit",
    "Document change clearly in writing"
  ],
  "confidenceScore": 85
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const changeOrder: ChangeOrderResponse = JSON.parse(response);

    changeOrder.confidenceScore = Math.min(100, changeOrder.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'change_order',
      timestamp: new Date(),
      prediction: changeOrder,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'change_order', responseTime, 200, {
      jobId: request.jobId,
      recommendation: changeOrder.recommendation
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      changeOrder,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: changeOrder.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'change_order', responseTime, 500);

    return createAPIResponse<ChangeOrderResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze change order',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

