import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface DisputePredictionRequest {
  jobId: string;
  contractorId?: string;
  homeownerId?: string;
  jobStatus: string;
  communicationHistory?: Array<{
    date: string;
    type: string;
    sentiment: 'positive' | 'neutral' | 'negative';
  }>;
  issues?: string[];
}

export interface DisputePredictionResponse {
  disputeRisk: number; // 0-1
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: Array<{
    factor: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  preventionStrategies: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function disputePredictionAPI(
  request: DisputePredictionRequest,
  apiKeyId: string
): Promise<APIResponse<DisputePredictionResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('dispute_prediction');

    const prompt = `You are an expert dispute resolution analyst specializing in predicting and preventing contractor-homeowner disputes.

LEARNING CONTEXT:
- Total dispute predictions: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Predict dispute risk:

JOB ID: ${request.jobId}
${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
${request.homeownerId ? `HOMEOWNER ID: ${request.homeownerId}` : ''}
JOB STATUS: ${request.jobStatus}
${request.communicationHistory && request.communicationHistory.length > 0 ? `COMMUNICATION HISTORY: ${JSON.stringify(request.communicationHistory)}` : ''}
${request.issues && request.issues.length > 0 ? `ISSUES: ${request.issues.join(', ')}` : ''}

Assess dispute risk, identify risk factors, and recommend prevention strategies.

Respond with valid JSON in this exact format:
{
  "disputeRisk": 0.35,
  "riskLevel": "medium",
  "riskFactors": [
    {
      "factor": "Negative communication sentiment",
      "severity": "medium"
    }
  ],
  "preventionStrategies": [
    "Schedule in-person meeting to address concerns",
    "Document all agreements in writing"
  ],
  "recommendations": [
    "Proactive communication recommended",
    "Consider mediation if issues persist"
  ],
  "confidenceScore": 81
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const prediction: DisputePredictionResponse = JSON.parse(response);

    prediction.confidenceScore = Math.min(100, prediction.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'dispute_prediction',
      timestamp: new Date(),
      prediction: prediction,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'dispute_prediction', responseTime, 200, {
      jobId: request.jobId,
      riskLevel: prediction.riskLevel
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      prediction,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: prediction.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'dispute_prediction', responseTime, 500);

    return createAPIResponse<DisputePredictionResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to predict dispute risk',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

