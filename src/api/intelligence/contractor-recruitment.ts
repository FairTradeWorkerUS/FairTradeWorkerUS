import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface ContractorRecruitmentRequest {
  location: { zipCode: string; state: string };
  trade: string;
  experienceLevel?: 'entry' | 'mid' | 'senior' | 'master';
  requirements?: string[];
}

export interface ContractorRecruitmentResponse {
  recruitmentStrategy: {
    channels: string[];
    messaging: string;
    compensation: { min: number; max: number };
  };
  marketInsights: {
    availability: 'high' | 'medium' | 'low';
    competition: 'low' | 'medium' | 'high';
    averageRate: number;
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function contractorRecruitmentAPI(
  request: ContractorRecruitmentRequest,
  apiKeyId: string
): Promise<APIResponse<ContractorRecruitmentResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('contractor_recruitment');

    const prompt = `You are an expert talent acquisition specialist for construction trades.

LEARNING CONTEXT:
- Total recruitment analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Develop recruitment strategy:

LOCATION: ${request.location.zipCode}, ${request.location.state}
TRADE: ${request.trade}
${request.experienceLevel ? `EXPERIENCE LEVEL: ${request.experienceLevel}` : ''}
${request.requirements && request.requirements.length > 0 ? `REQUIREMENTS: ${request.requirements.join(', ')}` : ''}

Recommend recruitment channels, messaging, compensation ranges, and market insights.

Respond with valid JSON in this exact format:
{
  "recruitmentStrategy": {
    "channels": [
      "Trade school partnerships",
      "Industry job boards",
      "Social media targeting"
    ],
    "messaging": "Join a growing team with competitive pay and benefits",
    "compensation": {
      "min": 25,
      "max": 35
    }
  },
  "marketInsights": {
    "availability": "medium",
    "competition": "high",
    "averageRate": 28
  },
  "recommendations": [
    "Offer above-market rates to attract top talent",
    "Emphasize growth opportunities and training"
  ],
  "confidenceScore": 79
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const recruitment: ContractorRecruitmentResponse = JSON.parse(response);

    recruitment.confidenceScore = Math.min(100, recruitment.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'contractor_recruitment',
      timestamp: new Date(),
      prediction: recruitment,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'contractor_recruitment', responseTime, 200, {
      location: request.location,
      trade: request.trade
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      recruitment,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: recruitment.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'contractor_recruitment', responseTime, 500);

    return createAPIResponse<ContractorRecruitmentResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to develop recruitment strategy',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

