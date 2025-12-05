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
  bidScenarios?: {
    aggressive: {
      bid: number;
      winProbability: number;
      margin: number;
      description: string;
    };
    balanced: {
      bid: number;
      winProbability: number;
      margin: number;
      description: string;
    };
    premium: {
      bid: number;
      winProbability: number;
      margin: number;
      description: string;
    };
  };
  winProbability: number;
  winProbabilityBreakdown?: {
    baseProbability: number;
    contractorProfileAdjustment: number;
    competitiveLandscapeAdjustment: number;
    marketConditionsAdjustment: number;
  };
  competitivePosition: 'below-market' | 'competitive' | 'premium';
  positionDetails?: {
    priceRank: number;
    percentile: number;
    distanceFromLowest: number;
    distanceFromHighest: number;
    distanceFromAverage: number;
    positionExplanation: string;
  };
  analysis: {
    marketAverage: number;
    marketMedian?: number;
    bidSpread?: number;
    competitionIntensity?: 'low' | 'medium' | 'high';
    priceRank: number;
    valueProposition: string;
  };
  valueProposition?: {
    overall: string;
    priceToValueRatio?: number;
    qualityIndicators?: string[];
    uniqueSellingPoints?: string[];
  };
  recommendations: string[];
  scenarios?: {
    bestCase: {
      description: string;
      outcome: string;
    };
    worstCase: {
      description: string;
      outcome: string;
    };
    mostLikely: {
      description: string;
      outcome: string;
    };
  };
  confidenceScore: number;
  confidenceBreakdown?: {
    winProbability: number;
    marketAnalysis: number;
    recommendations: number;
  };
  additionalInsights?: {
    marketTiming?: string;
    seasonalFactors?: string;
    relationshipValue?: string;
    futureOpportunity?: string;
  };
}

export async function competitiveBidAPI(
  request: CompetitiveBidRequest,
  apiKeyId: string
): Promise<APIResponse<CompetitiveBidResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('competitive_bid');

    const prompt = `You are an ELITE competitive bidding strategist with 25+ years of experience, analyzing bid positioning and win probability with EXTREME DEPTH and COMPREHENSIVE STRATEGIC INSIGHT.

LEARNING CONTEXT:
- Total bid analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

=== COMPETITIVE BID ANALYSIS REQUEST ===

JOB ID: ${request.jobId}
CURRENT BID: $${request.currentBid}
${request.competitorBids && request.competitorBids.length > 0 ? `COMPETITOR BIDS: $${request.competitorBids.join(', $')}` : ''}
${request.contractorProfile ? `CONTRACTOR RATING: ${request.contractorProfile.rating}/100, EXPERIENCE: ${request.contractorProfile.experience} years, COMPLETED JOBS: ${request.contractorProfile.completedJobs}` : ''}

=== ANALYSIS REQUIREMENTS (50X DEPTH) ===

You must provide an EXTREMELY COMPREHENSIVE competitive bid analysis covering:

1. BID POSITIONING ANALYSIS:
   - Current bid position relative to competitors
   - Market average calculation
   - Price rank (1st, 2nd, 3rd, etc.)
   - Percentile position (top 10%, middle 50%, etc.)
   - Distance from lowest bid
   - Distance from highest bid
   - Distance from market average

2. WIN PROBABILITY CALCULATION (MULTI-FACTOR):
   - Base probability from price position
   - Contractor profile adjustment (rating, experience, jobs completed)
   - Competitive landscape adjustment
   - Market conditions adjustment
   - Job-specific factors adjustment
   - Overall win probability (0.0-1.0)

3. RECOMMENDED BID STRATEGY:
   - Optimal bid amount with detailed justification
   - Bid adjustment percentage (positive or negative)
   - Multiple bid scenarios:
     * Aggressive bid (higher win probability, lower margin)
     * Balanced bid (optimal win probability/margin balance)
     * Premium bid (lower win probability, higher margin)
   - Expected outcome for each scenario

4. COMPETITIVE POSITION ASSESSMENT:
   - Position category: "below-market", "competitive", "premium"
   - Detailed explanation of position
   - Strengths in current position
   - Weaknesses in current position
   - Competitive advantages
   - Competitive disadvantages

5. VALUE PROPOSITION ANALYSIS:
   - Overall value proposition statement
   - Price-to-value ratio
   - Quality indicators
   - Experience indicators
   - Reliability indicators
   - Unique selling points

6. MARKET ANALYSIS:
   - Market average bid
   - Market median bid
   - Bid spread analysis
   - Competition intensity (low/medium/high)
   - Market trends affecting pricing
   - Regional pricing factors

7. STRATEGIC RECOMMENDATIONS (EXTENSIVE):
   - Immediate bid adjustment recommendations
   - Proposal enhancement suggestions
   - Value communication strategies
   - Competitive differentiation tactics
   - Risk mitigation strategies
   - Opportunity maximization tactics
   - Long-term relationship building suggestions

8. SCENARIO ANALYSIS:
   - Best case scenario (if bid accepted)
   - Worst case scenario (if bid rejected)
   - Most likely scenario
   - Alternative strategies if current bid fails

9. CONFIDENCE SCORING:
   - Overall confidence in analysis (0-100)
   - Confidence breakdown:
     * Win probability confidence
     * Market analysis confidence
     * Recommendation confidence

10. ADDITIONAL INSIGHTS:
    - Market timing considerations
    - Seasonal factors
    - Contractor capacity considerations
    - Relationship value assessment
    - Future opportunity potential

Respond with valid JSON in this EXACT format (include ALL fields):
{
  "recommendedBid": 12250,
  "bidAdjustment": -2.0,
  "bidScenarios": {
    "aggressive": {
      "bid": 11800,
      "winProbability": 0.85,
      "margin": 0.15,
      "description": "Higher win probability, lower margin"
    },
    "balanced": {
      "bid": 12250,
      "winProbability": 0.76,
      "margin": 0.22,
      "description": "Optimal balance of win probability and margin"
    },
    "premium": {
      "bid": 12800,
      "winProbability": 0.58,
      "margin": 0.28,
      "description": "Lower win probability, higher margin"
    }
  },
  "winProbability": 0.76,
  "winProbabilityBreakdown": {
    "baseProbability": 0.70,
    "contractorProfileAdjustment": 0.08,
    "competitiveLandscapeAdjustment": -0.02,
    "marketConditionsAdjustment": 0.00
  },
  "competitivePosition": "competitive",
  "positionDetails": {
    "priceRank": 2,
    "percentile": 0.25,
    "distanceFromLowest": 500,
    "distanceFromHighest": -1200,
    "distanceFromAverage": -250,
    "positionExplanation": "Detailed explanation of competitive position"
  },
  "analysis": {
    "marketAverage": 12500,
    "marketMedian": 12300,
    "bidSpread": 2400,
    "competitionIntensity": "medium",
    "priceRank": 2,
    "valueProposition": "Strong value with excellent contractor profile, competitive pricing, and proven track record"
  },
  "valueProposition": {
    "overall": "Strong value with excellent contractor profile",
    "priceToValueRatio": 0.92,
    "qualityIndicators": ["High rating", "Extensive experience", "Proven track record"],
    "uniqueSellingPoints": ["Local expertise", "Fast response time", "Quality guarantee"]
  },
  "recommendations": [
    "Reduce bid by 2% to improve win probability while maintaining competitive margin",
    "Emphasize experience and rating in proposal to justify premium positioning",
    "Highlight completed jobs count to demonstrate reliability",
    "Consider offering value-added services to differentiate from competitors",
    "Follow up proactively to show commitment and interest"
  ],
  "scenarios": {
    "bestCase": {
      "description": "Bid accepted, project completed successfully",
      "outcome": "Revenue generated, relationship established, positive review potential"
    },
    "worstCase": {
      "description": "Bid rejected, competitor wins",
      "outcome": "No revenue, opportunity lost, but market intelligence gained"
    },
    "mostLikely": {
      "description": "Bid competitive, decision pending",
      "outcome": "Good chance of acceptance with minor adjustments"
    }
  },
  "confidenceScore": 85,
  "confidenceBreakdown": {
    "winProbability": 82,
    "marketAnalysis": 88,
    "recommendations": 85
  },
  "additionalInsights": {
    "marketTiming": "Current market conditions favor competitive pricing",
    "seasonalFactors": "No significant seasonal impacts",
    "relationshipValue": "High - potential for repeat business",
    "futureOpportunity": "Strong - homeowner has multiple properties"
  }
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

