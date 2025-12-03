import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface FailurePredictionRequest {
  jobId: string;
  contractorId?: string;
  jobType: string;
  complexity: 'simple' | 'moderate' | 'complex';
  contractorExperience?: number;
  previousIssues?: string[];
}

export interface FailurePredictionResponse {
  failureRisk: number; // 0-1
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: Array<{
    factor: string;
    severity: 'low' | 'medium' | 'high';
    impact: string;
  }>;
  mitigationStrategies: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function failurePredictionAPI(
  request: FailurePredictionRequest,
  apiKeyId: string
): Promise<APIResponse<FailurePredictionResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('failure_prediction');

    const prompt = `You are an expert risk analyst specializing in predicting project failures and quality issues.

LEARNING CONTEXT:
- Total failure predictions: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Predict failure risk:

JOB ID: ${request.jobId}
${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
JOB TYPE: ${request.jobType}
COMPLEXITY: ${request.complexity}
${request.contractorExperience ? `CONTRACTOR EXPERIENCE: ${request.contractorExperience} years` : ''}
${request.previousIssues && request.previousIssues.length > 0 ? `PREVIOUS ISSUES: ${request.previousIssues.join(', ')}` : ''}

Assess failure risk, identify risk factors, and recommend mitigation strategies.

Respond with valid JSON in this exact format:
{
  "failureRisk": 0.25,
  "riskLevel": "medium",
  "riskFactors": [
    {
      "factor": "High complexity job",
      "severity": "medium",
      "impact": "Increased likelihood of scope issues"
    }
  ],
  "mitigationStrategies": [
    "Conduct detailed pre-job inspection",
    "Set clear milestones and checkpoints"
  ],
  "recommendations": [
    "Assign experienced project manager",
    "Increase quality control checkpoints"
  ],
  "confidenceScore": 82
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const prediction: FailurePredictionResponse = JSON.parse(response);

    prediction.confidenceScore = Math.min(100, prediction.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'failure_prediction',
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'failure_prediction', responseTime, 200, {
      jobId: request.jobId,
      complexity: request.complexity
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
    await intelligenceDB.recordAPIUsage(apiKeyId, 'failure_prediction', responseTime, 500);

    return createAPIResponse<FailurePredictionResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to predict failure risk',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

