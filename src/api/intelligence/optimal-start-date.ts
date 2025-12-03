import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface OptimalStartDateRequest {
  jobType: string;
  location: { zipCode: string; state: string };
  preferredStart?: string;
  contractorAvailability?: Array<{
    date: string;
    available: boolean;
  }>;
  weatherSensitive?: boolean;
  permitRequired?: boolean;
  estimatedPermitTime?: number; // days
}

export interface OptimalStartDateResponse {
  optimalStartDate: string;
  alternativeDates: string[];
  factors: Array<{
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
  }>;
  recommendations: string[];
  confidenceScore: number;
}

export async function optimalStartDateAPI(
  request: OptimalStartDateRequest,
  apiKeyId: string
): Promise<APIResponse<OptimalStartDateResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('optimal_start_date');

    const prompt = `You are an expert project scheduling analyst specializing in optimal start date selection for construction projects.

LEARNING CONTEXT:
- Total start date analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Determine optimal start date:

JOB TYPE: ${request.jobType}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.preferredStart ? `PREFERRED START: ${request.preferredStart}` : ''}
${request.contractorAvailability && request.contractorAvailability.length > 0 ? `CONTRACTOR AVAILABILITY: ${JSON.stringify(request.contractorAvailability)}` : ''}
WEATHER SENSITIVE: ${request.weatherSensitive ? 'Yes' : 'No'}
PERMIT REQUIRED: ${request.permitRequired ? 'Yes' : 'No'}
${request.estimatedPermitTime ? `ESTIMATED PERMIT TIME: ${request.estimatedPermitTime} days` : ''}

Recommend optimal start date considering weather, permits, contractor availability, and seasonal factors.

Respond with valid JSON in this exact format:
{
  "optimalStartDate": "2026-03-15",
  "alternativeDates": ["2026-03-20", "2026-03-25"],
  "factors": [
    {
      "factor": "Favorable weather conditions",
      "impact": "positive"
    },
    {
      "factor": "Permit processing time",
      "impact": "negative"
    }
  ],
  "recommendations": [
    "Start March 15 for optimal weather window",
    "Apply for permits 2 weeks in advance"
  ],
  "confidenceScore": 85
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const startDate: OptimalStartDateResponse = JSON.parse(response);

    startDate.confidenceScore = Math.min(100, startDate.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'optimal_start_date',
      timestamp: new Date(),
      prediction: startDate,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'optimal_start_date', responseTime, 200, {
      location: request.location,
      jobType: request.jobType
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      startDate,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: startDate.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'optimal_start_date', responseTime, 500);

    return createAPIResponse<OptimalStartDateResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to determine optimal start date',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

