import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface CapitalIntelligenceRequest {
  contractorId?: string;
  currentCapital: number;
  upcomingExpenses?: Array<{
    category: string;
    amount: number;
    dueDate: string;
  }>;
  projectedRevenue?: Array<{
    month: string;
    amount: number;
  }>;
}

export interface CapitalIntelligenceResponse {
  capitalHealth: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  cashflowForecast: Array<{
    month: string;
    startingBalance: number;
    revenue: number;
    expenses: number;
    endingBalance: number;
  }>;
  recommendations: string[];
  riskAlerts: string[];
  confidenceScore: number;
}

export async function capitalIntelligenceAPI(
  request: CapitalIntelligenceRequest,
  apiKeyId: string
): Promise<APIResponse<CapitalIntelligenceResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('capital_intelligence');

    const prompt = `You are an expert financial analyst specializing in contractor capital management and cashflow forecasting.

LEARNING CONTEXT:
- Total capital analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze capital intelligence:

${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
CURRENT CAPITAL: $${request.currentCapital}
${request.upcomingExpenses && request.upcomingExpenses.length > 0 ? `UPCOMING EXPENSES: ${JSON.stringify(request.upcomingExpenses)}` : ''}
${request.projectedRevenue && request.projectedRevenue.length > 0 ? `PROJECTED REVENUE: ${JSON.stringify(request.projectedRevenue)}` : ''}

Assess capital health, forecast cashflow, identify risks, and provide financial recommendations.

Respond with valid JSON in this exact format:
{
  "capitalHealth": "good",
  "cashflowForecast": [
    {
      "month": "2026-01",
      "startingBalance": 45000,
      "revenue": 35000,
      "expenses": 28000,
      "endingBalance": 52000
    }
  ],
  "recommendations": [
    "Maintain current capital reserves",
    "Consider line of credit for seasonal fluctuations"
  ],
  "riskAlerts": [],
  "confidenceScore": 82
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const intelligence: CapitalIntelligenceResponse = JSON.parse(response);

    intelligence.confidenceScore = Math.min(100, intelligence.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'capital_intelligence',
      timestamp: new Date(),
      prediction: intelligence,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'capital_intelligence', responseTime, 200, {
      contractorId: request.contractorId,
      capitalHealth: intelligence.capitalHealth
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      intelligence,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: intelligence.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'capital_intelligence', responseTime, 500);

    return createAPIResponse<CapitalIntelligenceResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze capital intelligence',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

