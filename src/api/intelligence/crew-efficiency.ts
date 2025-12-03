import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface CrewEfficiencyRequest {
  crewId?: string;
  crewSize: number;
  jobType: string;
  jobComplexity: 'simple' | 'moderate' | 'complex';
  historicalPerformance?: Array<{
    jobId: string;
    estimatedHours: number;
    actualHours: number;
    crewSize: number;
  }>;
}

export interface CrewEfficiencyResponse {
  efficiencyScore: number; // 0-100
  optimalCrewSize: number;
  currentEfficiency: number; // percentage
  recommendations: string[];
  expectedImprovement: number; // percentage
  confidenceScore: number;
}

export async function crewEfficiencyAPI(
  request: CrewEfficiencyRequest,
  apiKeyId: string
): Promise<APIResponse<CrewEfficiencyResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('crew_efficiency');

    const prompt = `You are an expert operations analyst specializing in crew efficiency and workforce optimization.

LEARNING CONTEXT:
- Total efficiency analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze crew efficiency:

${request.crewId ? `CREW ID: ${request.crewId}` : ''}
CREW SIZE: ${request.crewSize}
JOB TYPE: ${request.jobType}
JOB COMPLEXITY: ${request.jobComplexity}
${request.historicalPerformance && request.historicalPerformance.length > 0 ? `HISTORICAL PERFORMANCE: ${JSON.stringify(request.historicalPerformance)}` : ''}

Assess crew efficiency, recommend optimal crew size, and suggest improvements.

Respond with valid JSON in this exact format:
{
  "efficiencyScore": 78,
  "optimalCrewSize": 4,
  "currentEfficiency": 0.85,
  "recommendations": [
    "Add one crew member to improve efficiency by 15%",
    "Implement staggered start times for better coordination"
  ],
  "expectedImprovement": 15.0,
  "confidenceScore": 83
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const efficiency: CrewEfficiencyResponse = JSON.parse(response);

    efficiency.confidenceScore = Math.min(100, efficiency.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'crew_efficiency',
      timestamp: new Date(),
      prediction: efficiency,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'crew_efficiency', responseTime, 200, {
      crewSize: request.crewSize,
      jobType: request.jobType
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      efficiency,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: efficiency.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'crew_efficiency', responseTime, 500);

    return createAPIResponse<CrewEfficiencyResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze crew efficiency',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

