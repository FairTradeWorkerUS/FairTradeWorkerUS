import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface BatchScopeRequest {
  jobs: Array<{
    id: string;
    description: string;
    location: { zipCode: string; state: string };
    videoUrl?: string;
    imageUrl?: string;
  }>;
}

export interface BatchScopeResponse {
  scopes: Array<{
    jobId: string;
    jobTitle: string;
    summary: string;
    category: string;
    estimatedCost: { min: number; max: number };
    laborHours: number;
    confidenceScore: number;
  }>;
  batchSummary: {
    totalJobs: number;
    totalEstimatedCost: { min: number; max: number };
    averageConfidence: number;
  };
  confidenceScore: number;
}

export async function batchScopeAPI(
  request: BatchScopeRequest,
  apiKeyId: string
): Promise<APIResponse<BatchScopeResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('batch_scope');

    const prompt = `You are an expert construction estimator analyzing multiple jobs in batch for efficient processing.

LEARNING CONTEXT:
- Total batch analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze batch of jobs:

JOBS: ${request.jobs.length} jobs
${request.jobs.map((job, i) => `
Job ${i + 1} (${job.id}):
- Description: ${job.description}
- Location: ${job.location.zipCode}, ${job.location.state}
${job.videoUrl ? `- Video: ${job.videoUrl}` : ''}
${job.imageUrl ? `- Image: ${job.imageUrl}` : ''}
`).join('\n')}

Provide detailed scopes for all jobs in the batch with cost estimates, labor hours, and categories.

Respond with valid JSON in this exact format:
{
  "scopes": [
    {
      "jobId": "job_123",
      "jobTitle": "Roof Repair - North Side",
      "summary": "Replace damaged shingles on north-facing roof section",
      "category": "Exterior & Lifestyle",
      "estimatedCost": {
        "min": 3500,
        "max": 5500
      },
      "laborHours": 16,
      "confidenceScore": 87
    }
  ],
  "batchSummary": {
    "totalJobs": 5,
    "totalEstimatedCost": {
      "min": 15000,
      "max": 25000
    },
    "averageConfidence": 85
  },
  "confidenceScore": 85
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const batch: BatchScopeResponse = JSON.parse(response);

    batch.confidenceScore = Math.min(100, batch.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'batch_scope',
      timestamp: new Date(),
      prediction: batch,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'batch_scope', responseTime, 200, {
      jobCount: request.jobs.length
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      batch,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: batch.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'batch_scope', responseTime, 500);

    return createAPIResponse<BatchScopeResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze batch scope',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

