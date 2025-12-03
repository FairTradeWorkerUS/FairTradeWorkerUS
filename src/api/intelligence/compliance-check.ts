import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface ComplianceCheckRequest {
  contractorId?: string;
  jobType: string;
  location: { zipCode: string; state: string; city?: string };
  licenses?: Array<{
    type: string;
    number: string;
    state: string;
    expiryDate: string;
  }>;
}

export interface ComplianceCheckResponse {
  compliant: boolean;
  complianceScore: number; // 0-100
  requirements: Array<{
    requirement: string;
    status: 'met' | 'missing' | 'expired' | 'invalid';
    priority: 'low' | 'medium' | 'high' | 'critical';
  }>;
  recommendations: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidenceScore: number;
}

export async function complianceCheckAPI(
  request: ComplianceCheckRequest,
  apiKeyId: string
): Promise<APIResponse<ComplianceCheckResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('compliance_check');

    const prompt = `You are an expert compliance analyst specializing in construction licensing and regulatory requirements.

LEARNING CONTEXT:
- Total compliance checks: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Check compliance:

${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}
JOB TYPE: ${request.jobType}
LOCATION: ${request.location.zipCode}, ${request.location.state}${request.location.city ? `, ${request.location.city}` : ''}
${request.licenses && request.licenses.length > 0 ? `LICENSES: ${JSON.stringify(request.licenses)}` : ''}

Verify compliance with local, state, and federal requirements for the specified job type and location.

Respond with valid JSON in this exact format:
{
  "compliant": true,
  "complianceScore": 92,
  "requirements": [
    {
      "requirement": "General Contractor License",
      "status": "met",
      "priority": "critical"
    },
    {
      "requirement": "Workers Compensation Insurance",
      "status": "met",
      "priority": "high"
    }
  ],
  "recommendations": [
    "All requirements met - proceed with job",
    "Renew insurance policy before expiry date"
  ],
  "riskLevel": "low",
  "confidenceScore": 89
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const compliance: ComplianceCheckResponse = JSON.parse(response);

    compliance.confidenceScore = Math.min(100, compliance.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'compliance_check',
      timestamp: new Date(),
      prediction: compliance,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'compliance_check', responseTime, 200, {
      location: request.location,
      compliant: compliance.compliant
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      compliance,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: compliance.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'compliance_check', responseTime, 500);

    return createAPIResponse<ComplianceCheckResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to check compliance',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

