import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface CustomerLifetimeValueRequest {
  homeownerId: string;
  homeownerHistory?: {
    previousJobs: number;
    totalSpent: number;
    averageJobValue: number;
    referralCount?: number;
  };
  propertyType?: string;
  location?: { zipCode: string; state: string };
}

export interface CustomerLifetimeValueResponse {
  lifetimeValue: number;
  projectedValue: {
    oneYear: number;
    threeYear: number;
    fiveYear: number;
  };
  customerSegment: 'high-value' | 'medium-value' | 'low-value' | 'new';
  factors: Array<{
    factor: string;
    impact: number;
  }>;
  recommendations: string[];
  confidenceScore: number;
}

export async function customerLifetimeValueAPI(
  request: CustomerLifetimeValueRequest,
  apiKeyId: string
): Promise<APIResponse<CustomerLifetimeValueResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('customer_lifetime_value');

    const prompt = `You are an expert customer analytics specialist calculating lifetime value for home services customers.

LEARNING CONTEXT:
- Total CLV analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Calculate customer lifetime value:

HOMEOWNER ID: ${request.homeownerId}
${request.homeownerHistory ? `HOMEOWNER HISTORY: ${JSON.stringify(request.homeownerHistory)}` : ''}
${request.propertyType ? `PROPERTY TYPE: ${request.propertyType}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Calculate lifetime value, project future value, segment customer, and provide retention recommendations.

Respond with valid JSON in this exact format:
{
  "lifetimeValue": 18500,
  "projectedValue": {
    "oneYear": 4500,
    "threeYear": 12000,
    "fiveYear": 18500
  },
  "customerSegment": "high-value",
  "factors": [
    {
      "factor": "High average job value",
      "impact": 0.35
    },
    {
      "factor": "Strong referral history",
      "impact": 0.25
    }
  ],
  "recommendations": [
    "Prioritize relationship management",
    "Offer loyalty rewards program"
  ],
  "confidenceScore": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const clv: CustomerLifetimeValueResponse = JSON.parse(response);

    clv.confidenceScore = Math.min(100, clv.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'customer_lifetime_value',
      timestamp: new Date(),
      prediction: clv,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'customer_lifetime_value', responseTime, 200, {
      homeownerId: request.homeownerId,
      segment: clv.customerSegment
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      clv,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: clv.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'customer_lifetime_value', responseTime, 500);

    return createAPIResponse<CustomerLifetimeValueResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to calculate customer lifetime value',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

