import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type {
  APIResponse,
  LearningFeedback
} from '@/types/intelligence-api';

export interface ScopeCreepRiskRequest {
  jobId?: string;
  initialScope: string;
  currentScope?: string;
  jobType: string;
  estimatedCost: { min: number; max: number };
  timeline: { start: string; end: string };
  changeOrders?: Array<{
    description: string;
    cost: number;
    requestedAt: string;
  }>;
  contractorExperience?: number;
  homeownerHistory?: {
    previousChangeOrders: number;
    averageChangeOrderValue: number;
  };
}

export interface ScopeCreepRiskResponse {
  riskScore: number; // 0-100, higher = more risk
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  probability: number; // 0-1 probability of scope creep
  estimatedAdditionalCost: { min: number; max: number };
  estimatedTimelineExtension: { min: number; max: number; unit: 'days' };
  riskFactors: Array<{
    factor: string;
    severity: 'low' | 'medium' | 'high';
    impact: string;
  }>;
  recommendations: string[];
  warningSigns: string[];
  mitigationStrategies: string[];
  confidenceScore: number;
}

export async function scopeCreepRiskAPI(
  request: ScopeCreepRiskRequest,
  apiKeyId: string
): Promise<APIResponse<ScopeCreepRiskResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('scope_creep_risk');

    const changeOrdersText = request.changeOrders && request.changeOrders.length > 0
      ? `\nCHANGE ORDERS:\n${request.changeOrders.map((co, i) => 
          `${i + 1}. ${co.description} - $${co.cost} (${co.requestedAt})`
        ).join('\n')}`
      : '';

    const homeownerHistoryText = request.homeownerHistory
      ? `\nHOMEOWNER HISTORY:\n- Previous change orders: ${request.homeownerHistory.previousChangeOrders}\n- Average change order value: $${request.homeownerHistory.averageChangeOrderValue}`
      : '';

    const prompt = `You are an expert construction project risk analyst specializing in scope creep prediction and prevention.

LEARNING CONTEXT:
- Total scope creep analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze this job for scope creep risk:

JOB TYPE: ${request.jobType}
INITIAL SCOPE: ${request.initialScope}
${request.currentScope ? `CURRENT SCOPE: ${request.currentScope}` : ''}
ESTIMATED COST: $${request.estimatedCost.min} - $${request.estimatedCost.max}
TIMELINE: ${request.timeline.start} to ${request.timeline.end}
${request.contractorExperience ? `CONTRACTOR EXPERIENCE: ${request.contractorExperience} years` : ''}${changeOrdersText}${homeownerHistoryText}

Analyze the risk of scope creep (unplanned changes, additions, or modifications that increase cost and timeline).

Respond with valid JSON in this exact format:
{
  "riskScore": 65,
  "riskLevel": "high",
  "probability": 0.72,
  "estimatedAdditionalCost": {
    "min": 2500,
    "max": 8500
  },
  "estimatedTimelineExtension": {
    "min": 3,
    "max": 12,
    "unit": "days"
  },
  "riskFactors": [
    {
      "factor": "Vague initial scope description",
      "severity": "high",
      "impact": "High likelihood of misunderstandings leading to change orders"
    }
  ],
  "recommendations": [
    "Create detailed written scope document",
    "Include contingency buffer of 15-20%"
  ],
  "warningSigns": [
    "Homeowner frequently asks 'can you also...'",
    "Initial scope lacks specific measurements"
  ],
  "mitigationStrategies": [
    "Require written approval for all changes",
    "Set clear change order process upfront"
  ],
  "confidenceScore": 87
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const riskAnalysis: ScopeCreepRiskResponse = JSON.parse(response);

    riskAnalysis.confidenceScore = Math.min(
      100,
      riskAnalysis.confidenceScore * learningContext.confidenceAdjustment
    );

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'scope_creep_risk',
      timestamp: new Date(),
      prediction: riskAnalysis,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);

    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'scope_creep_risk', responseTime, 200, {
      jobType: request.jobType,
      hasChangeOrders: !!(request.changeOrders && request.changeOrders.length > 0),
      riskLevel: riskAnalysis.riskLevel
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      riskAnalysis,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: riskAnalysis.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'scope_creep_risk', responseTime, 500);

    return createAPIResponse<ScopeCreepRiskResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze scope creep risk',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

