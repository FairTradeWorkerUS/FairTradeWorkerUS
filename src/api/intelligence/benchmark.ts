import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface BenchmarkRequest {
  contractorId?: string;
  metric: 'pricing' | 'efficiency' | 'quality' | 'customer-satisfaction' | 'profitability';
  serviceCategory?: string;
  location?: { zipCode: string; state: string };
}

export interface BenchmarkResponse {
  contractorScore: number; // 0-100
  marketAverage: number;
  marketPercentile: number; // 0-100
  position: 'top-10' | 'top-25' | 'top-50' | 'below-average';
  comparison: {
    vsMarket: number; // percentage difference
    vsTopPerformers: number; // percentage difference
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function benchmarkAPI(
  request: BenchmarkRequest,
  apiKeyId: string
): Promise<APIResponse<BenchmarkResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('benchmark');

    const prompt = `You are an expert benchmarking analyst specializing in contractor performance comparison and market positioning.

LEARNING CONTEXT:
- Total benchmark analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Benchmark performance:

${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
METRIC: ${request.metric}
${request.serviceCategory ? `SERVICE CATEGORY: ${request.serviceCategory}` : ''}
${request.location ? `LOCATION: ${request.location.zipCode}, ${request.location.state}` : ''}

Compare contractor performance against market averages and top performers.

Respond with valid JSON in this exact format:
{
  "contractorScore": 78,
  "marketAverage": 65,
  "marketPercentile": 82,
  "position": "top-25",
  "comparison": {
    "vsMarket": 20.0,
    "vsTopPerformers": -12.5
  },
  "recommendations": [
    "Performance above market average",
    "Focus on efficiency improvements to reach top 10%"
  ],
  "confidenceScore": 86
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const benchmark: BenchmarkResponse = JSON.parse(response);

    benchmark.confidenceScore = Math.min(100, benchmark.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'benchmark',
      timestamp: new Date(),
      prediction: benchmark,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'benchmark', responseTime, 200, {
      metric: request.metric,
      position: benchmark.position
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      benchmark,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: benchmark.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'benchmark', responseTime, 500);

    return createAPIResponse<BenchmarkResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to benchmark performance',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

