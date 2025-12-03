import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface PricingOracleRequest {
  jobType: string;
  location: { zipCode: string; state: string };
  squareFootage?: number;
  complexity: 'simple' | 'moderate' | 'complex' | 'custom';
  materials?: string[];
  laborHours?: number;
  marketConditions?: 'normal' | 'high-demand' | 'low-demand';
}

export interface PricingOracleResponse {
  optimalPrice: number;
  priceRange: { min: number; max: number };
  marketAverage: number;
  competitivePosition: 'below-market' | 'market-rate' | 'premium';
  winProbability: number;
  pricingStrategy: string;
  recommendations: string[];
  confidenceScore: number;
}

export async function pricingOracleAPI(
  request: PricingOracleRequest,
  apiKeyId: string
): Promise<APIResponse<PricingOracleResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('pricing_oracle');

    const prompt = `You are an expert pricing strategist for home services with deep market intelligence.

LEARNING CONTEXT:
- Total pricing analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze optimal pricing for this job:

JOB TYPE: ${request.jobType}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.squareFootage ? `SQUARE FOOTAGE: ${request.squareFootage}` : ''}
COMPLEXITY: ${request.complexity}
${request.materials && request.materials.length > 0 ? `MATERIALS: ${request.materials.join(', ')}` : ''}
${request.laborHours ? `LABOR HOURS: ${request.laborHours}` : ''}
MARKET CONDITIONS: ${request.marketConditions || 'normal'}

Determine the optimal price that maximizes win probability while maintaining profitability.

Respond with valid JSON in this exact format:
{
  "optimalPrice": 12500,
  "priceRange": {
    "min": 11000,
    "max": 14000
  },
  "marketAverage": 12000,
  "competitivePosition": "market-rate",
  "winProbability": 0.78,
  "pricingStrategy": "Competitive pricing with value-add positioning",
  "recommendations": [
    "Price at $12,500 for 78% win probability",
    "Consider bundling related services to increase value perception"
  ],
  "confidenceScore": 89
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const pricing: PricingOracleResponse = JSON.parse(response);

    pricing.confidenceScore = Math.min(100, pricing.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'pricing_oracle',
      timestamp: new Date(),
      prediction: pricing,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'pricing_oracle', responseTime, 200, {
      jobType: request.jobType,
      location: request.location
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      pricing,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: pricing.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'pricing_oracle', responseTime, 500);

    return createAPIResponse<PricingOracleResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze pricing',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

