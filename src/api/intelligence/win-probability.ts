import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface WinProbabilityRequest {
  jobId: string;
  bidAmount: number;
  contractorId?: string;
  competitorCount?: number;
  contractorRating?: number;
  contractorExperience?: number;
  previousWins?: number;
  location?: { zipCode: string; state: string };
}

export interface WinProbabilityResponse {
  winProbability: number; // 0-1
  probabilityPercentage: number; // 0-100
  confidence: 'low' | 'medium' | 'high';
  factors: Array<{
    factor: string;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
  }>;
  recommendations: string[];
  optimalBidRange?: { min: number; max: number };
  confidenceScore: number;
}

export async function winProbabilityAPI(
  request: WinProbabilityRequest,
  apiKeyId: string
): Promise<APIResponse<WinProbabilityResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('win_probability');

    const prompt = `You are an expert bid analyst specializing in predicting win probability for contractor bids.

LEARNING CONTEXT:
- Total win probability analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze win probability for this bid:

JOB ID: ${request.jobId}
BID AMOUNT: $${request.bidAmount}
${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
${request.competitorCount ? `COMPETITOR COUNT: ${request.competitorCount}` : ''}
${request.contractorRating ? `CONTRACTOR RATING: ${request.contractorRating}/100` : ''}
${request.contractorExperience ? `CONTRACTOR EXPERIENCE: ${request.contractorExperience} years` : ''}
${request.previousWins ? `PREVIOUS WINS: ${request.previousWins}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Calculate the probability of winning this bid based on price, contractor profile, competition, and market factors.

Respond with valid JSON in this exact format:
{
  "winProbability": 0.72,
  "probabilityPercentage": 72,
  "confidence": "high",
  "factors": [
    {
      "factor": "Competitive pricing",
      "impact": "positive",
      "weight": 0.35
    },
    {
      "factor": "High contractor rating",
      "impact": "positive",
      "weight": 0.25
    }
  ],
  "recommendations": [
    "Bid is well-positioned for win",
    "Consider highlighting experience in initial message"
  ],
  "optimalBidRange": {
    "min": 11500,
    "max": 13500
  },
  "confidenceScore": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const probability: WinProbabilityResponse = JSON.parse(response);

    probability.confidenceScore = Math.min(100, probability.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'win_probability',
      timestamp: new Date(),
      prediction: probability,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'win_probability', responseTime, 200, {
      jobId: request.jobId,
      bidAmount: request.bidAmount
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      probability,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: probability.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'win_probability', responseTime, 500);

    return createAPIResponse<WinProbabilityResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze win probability',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

