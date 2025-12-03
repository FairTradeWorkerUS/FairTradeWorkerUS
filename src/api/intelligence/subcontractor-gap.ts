import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface SubcontractorGapRequest {
  contractorId: string;
  jobRequirements: {
    trades: string[];
    skills: string[];
    certifications?: string[];
  };
  currentSubcontractors?: Array<{
    id: string;
    trades: string[];
    availability: 'available' | 'busy' | 'unavailable';
  }>;
}

export interface SubcontractorGapResponse {
  gaps: Array<{
    trade: string;
    skill: string;
    gapType: 'missing' | 'unavailable' | 'insufficient';
    priority: 'low' | 'medium' | 'high';
  }>;
  recommendations: string[];
  urgency: 'low' | 'medium' | 'high';
  confidenceScore: number;
}

export async function subcontractorGapAPI(
  request: SubcontractorGapRequest,
  apiKeyId: string
): Promise<APIResponse<SubcontractorGapResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('subcontractor_gap');

    const prompt = `You are an expert workforce analyst specializing in identifying subcontractor skill gaps and resource needs.

LEARNING CONTEXT:
- Total gap analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Identify subcontractor gaps:

CONTRACTOR ID: ${request.contractorId}
JOB REQUIREMENTS:
- Trades: ${request.jobRequirements.trades.join(', ')}
- Skills: ${request.jobRequirements.skills.join(', ')}
${request.jobRequirements.certifications && request.jobRequirements.certifications.length > 0 ? `- Certifications: ${request.jobRequirements.certifications.join(', ')}` : ''}
${request.currentSubcontractors && request.currentSubcontractors.length > 0 ? `CURRENT SUBCONTRACTORS: ${JSON.stringify(request.currentSubcontractors)}` : ''}

Identify gaps in subcontractor coverage, assess urgency, and recommend solutions.

Respond with valid JSON in this exact format:
{
  "gaps": [
    {
      "trade": "Electrical",
      "skill": "High-voltage wiring",
      "gapType": "missing",
      "priority": "high"
    }
  ],
  "recommendations": [
    "Recruit licensed electrician with high-voltage certification",
    "Consider partnering with electrical subcontractor"
  ],
  "urgency": "high",
  "confidenceScore": 86
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const gaps: SubcontractorGapResponse = JSON.parse(response);

    gaps.confidenceScore = Math.min(100, gaps.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'subcontractor_gap',
      timestamp: new Date(),
      prediction: gaps,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'subcontractor_gap', responseTime, 200, {
      contractorId: request.contractorId,
      gapCount: gaps.gaps.length
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      gaps,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: gaps.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'subcontractor_gap', responseTime, 500);

    return createAPIResponse<SubcontractorGapResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to identify subcontractor gaps',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

