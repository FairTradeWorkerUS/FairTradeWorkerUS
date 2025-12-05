import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface CompetitiveBidRequest {
  jobId: string;
  currentBid: number;
  competitorBids?: number[];
  contractorProfile?: {
    rating: number;
    experience: number;
    completedJobs: number;
  };
}

export interface CompetitiveBidResponse {
  recommendedBid: number;
  bidAdjustment: number; // percentage change
  winProbability: number;
  competitivePosition: 'below-market' | 'competitive' | 'premium';
  analysis: {
    marketAverage: number;
    priceRank: number;
    valueProposition: string;
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function competitiveBidAPI(
  request: CompetitiveBidRequest,
  apiKeyId: string
): Promise<APIResponse<CompetitiveBidResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('competitive_bid');

    const prompt = `You are an expert competitive bidding strategist analyzing bid positioning and win probability.

LEARNING CONTEXT:
- Total bid analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze competitive bid positioning:

JOB ID: ${request.jobId}
CURRENT BID: $${request.currentBid}
${request.competitorBids && request.competitorBids.length > 0 ? `COMPETITOR BIDS: $${request.competitorBids.join(', $')}` : ''}
${request.contractorProfile ? `CONTRACTOR RATING: ${request.contractorProfile.rating}/100, EXPERIENCE: ${request.contractorProfile.experience} years, COMPLETED JOBS: ${request.contractorProfile.completedJobs}` : ''}

Recommend optimal bid amount, analyze competitive position, and calculate win probability.

Respond with valid JSON in this exact format:
{
  "recommendedBid": 12250,
  "bidAdjustment": -2.0,
  "winProbability": 0.76,
  "competitivePosition": "competitive",
  "analysis": {
    "marketAverage": 12500,
    "priceRank": 2,
    "valueProposition": "Strong value with excellent contractor profile"
  },
  "recommendations": [
    "Reduce bid by 2% to improve win probability",
    "Emphasize experience and rating in proposal"
  ],
  "confidenceScore": 85
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const bid: CompetitiveBidResponse = JSON.parse(response);

    bid.confidenceScore = Math.min(100, bid.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'competitive_bid',
      timestamp: new Date(),
      prediction: bid,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'competitive_bid', responseTime, 200, {
      jobId: request.jobId,
      hasCompetitorBids: !!(request.competitorBids && request.competitorBids.length > 0)
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      bid,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: bid.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'competitive_bid', responseTime, 500);

    return createAPIResponse<CompetitiveBidResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze competitive bid',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

