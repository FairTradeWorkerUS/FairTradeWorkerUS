import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface CapacityOptimizationRequest {
  contractorId: string;
  currentJobs: Array<{
    id: string;
    estimatedHours: number;
    startDate: string;
    endDate: string;
  }>;
  availableHours: number; // per week
}

export interface CapacityOptimizationResponse {
  utilization: number; // 0-1
  capacityStatus: 'underutilized' | 'optimal' | 'overloaded';
  recommendations: string[];
  optimalJobLoad: number;
  schedulingSuggestions: Array<{
    action: string;
    reason: string;
  }>;
  confidenceScore: number;
}

export async function capacityOptimizationAPI(
  request: CapacityOptimizationRequest,
  apiKeyId: string
): Promise<APIResponse<CapacityOptimizationResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('capacity_optimization');

    const prompt = `You are an expert operations analyst specializing in contractor capacity and resource optimization.

LEARNING CONTEXT:
- Total capacity analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Optimize contractor capacity:

CONTRACTOR ID: ${request.contractorId}
CURRENT JOBS: ${request.currentJobs.length} jobs
${request.currentJobs.map((job, i) => `Job ${i + 1}: ${job.estimatedHours} hours, ${job.startDate} to ${job.endDate}`).join('\n')}
AVAILABLE HOURS PER WEEK: ${request.availableHours}

Analyze capacity utilization, identify optimization opportunities, and recommend scheduling improvements.

Respond with valid JSON in this exact format:
{
  "utilization": 0.85,
  "capacityStatus": "optimal",
  "recommendations": [
    "Current capacity is well-utilized",
    "Consider adding one more job to maximize revenue"
  ],
  "optimalJobLoad": 5,
  "schedulingSuggestions": [
    {
      "action": "Schedule overlapping jobs with different phases",
      "reason": "Maximize efficiency without overloading"
    }
  ],
  "confidenceScore": 87
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const optimization: CapacityOptimizationResponse = JSON.parse(response);

    optimization.confidenceScore = Math.min(100, optimization.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'capacity_optimization',
      timestamp: new Date(),
      prediction: optimization,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'capacity_optimization', responseTime, 200, {
      contractorId: request.contractorId,
      jobCount: request.currentJobs.length
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      optimization,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: optimization.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'capacity_optimization', responseTime, 500);

    return createAPIResponse<CapacityOptimizationResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to optimize capacity',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

