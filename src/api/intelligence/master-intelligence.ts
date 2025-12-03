import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface MasterIntelligenceRequest {
  jobId?: string;
  contractorId?: string;
  homeownerId?: string;
  analysisTypes: string[]; // e.g., ['pricing', 'risk', 'timeline', 'quality']
  context?: Record<string, any>;
}

export interface MasterIntelligenceResponse {
  analyses: Array<{
    type: string;
    result: any;
    confidence: number;
  }>;
  insights: Array<{
    insight: string;
    priority: 'low' | 'medium' | 'high';
    impact: string;
  }>;
  recommendations: string[];
  overallConfidence: number;
}

export async function masterIntelligenceAPI(
  request: MasterIntelligenceRequest,
  apiKeyId: string
): Promise<APIResponse<MasterIntelligenceResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('master_intelligence');

    const prompt = `You are a master intelligence analyst coordinating multiple AI analyses to provide comprehensive insights.

LEARNING CONTEXT:
- Total master analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Perform master intelligence analysis:

${request.jobId ? `JOB ID: ${request.jobId}` : ''}
${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
${request.homeownerId ? `HOMEOWNER ID: ${request.homeownerId}` : ''}
ANALYSIS TYPES: ${request.analysisTypes.join(', ')}
${request.context ? `CONTEXT: ${JSON.stringify(request.context)}` : ''}

Coordinate multiple intelligence analyses, synthesize insights, and provide comprehensive recommendations.

Respond with valid JSON in this exact format:
{
  "analyses": [
    {
      "type": "pricing",
      "result": {
        "optimalPrice": 12500,
        "winProbability": 0.78
      },
      "confidence": 85
    },
    {
      "type": "risk",
      "result": {
        "riskLevel": "medium",
        "riskScore": 45
      },
      "confidence": 82
    }
  ],
  "insights": [
    {
      "insight": "Price is well-positioned with acceptable risk level",
      "priority": "high",
      "impact": "Strong recommendation to proceed"
    }
  ],
  "recommendations": [
    "Proceed with job - all indicators positive",
    "Monitor risk factors during execution"
  ],
  "overallConfidence": 84
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const master: MasterIntelligenceResponse = JSON.parse(response);

    master.overallConfidence = Math.min(100, master.overallConfidence * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'master_intelligence',
      timestamp: new Date(),
      prediction: master,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'master_intelligence', responseTime, 200, {
      analysisCount: request.analysisTypes.length
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      master,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: master.overallConfidence
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'master_intelligence', responseTime, 500);

    return createAPIResponse<MasterIntelligenceResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to perform master intelligence analysis',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

