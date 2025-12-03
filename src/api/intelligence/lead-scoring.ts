import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface LeadScoringRequest {
  jobId: string;
  homeownerId?: string;
  jobDetails: {
    type: string;
    estimatedValue: number;
    urgency: 'low' | 'medium' | 'high' | 'emergency';
  };
  homeownerProfile?: {
    previousJobs: number;
    averageJobValue: number;
    responseRate: number;
  };
}

export interface LeadScoringResponse {
  leadScore: number; // 0-100
  scoreBreakdown: {
    value: number;
    urgency: number;
    homeownerQuality: number;
    conversionProbability: number;
  };
  quality: 'hot' | 'warm' | 'cold';
  recommendations: string[];
  confidenceScore: number;
}

export async function leadScoringAPI(
  request: LeadScoringRequest,
  apiKeyId: string
): Promise<APIResponse<LeadScoringResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('lead_scoring');

    const prompt = `You are an expert lead qualification specialist scoring leads for conversion probability and value.

LEARNING CONTEXT:
- Total lead scores: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Score lead quality:

JOB ID: ${request.jobId}
${request.homeownerId ? `HOMEOWNER ID: ${request.homeownerId}` : ''}
JOB TYPE: ${request.jobDetails.type}
ESTIMATED VALUE: $${request.jobDetails.estimatedValue}
URGENCY: ${request.jobDetails.urgency}
${request.homeownerProfile ? `HOMEOWNER PROFILE: ${JSON.stringify(request.homeownerProfile)}` : ''}

Calculate lead score based on value, urgency, homeowner quality, and conversion probability.

Respond with valid JSON in this exact format:
{
  "leadScore": 78,
  "scoreBreakdown": {
    "value": 25,
    "urgency": 20,
    "homeownerQuality": 18,
    "conversionProbability": 15
  },
  "quality": "warm",
  "recommendations": [
    "High-value lead with good conversion potential",
    "Prioritize quick response within 2 hours"
  ],
  "confidenceScore": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const scoring: LeadScoringResponse = JSON.parse(response);

    scoring.confidenceScore = Math.min(100, scoring.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'lead_scoring',
      timestamp: new Date(),
      prediction: scoring,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'lead_scoring', responseTime, 200, {
      jobId: request.jobId,
      leadScore: scoring.leadScore
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      scoring,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: scoring.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'lead_scoring', responseTime, 500);

    return createAPIResponse<LeadScoringResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to score lead',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

