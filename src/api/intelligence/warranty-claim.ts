import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface WarrantyClaimRequest {
  claimId?: string;
  jobId: string;
  issueDescription: string;
  issueType: string;
  jobCompletionDate: string;
  warrantyPeriod: number; // months
  contractorId?: string;
}

export interface WarrantyClaimResponse {
  claimValidity: 'valid' | 'invalid' | 'questionable';
  validityScore: number; // 0-100
  analysis: {
    withinWarranty: boolean;
    issueType: string;
    likelyCause: string;
    contractorFault: 'yes' | 'no' | 'partial' | 'unknown';
  };
  recommendations: string[];
  estimatedResolutionCost: { min: number; max: number };
  confidenceScore: number;
}

export async function warrantyClaimAPI(
  request: WarrantyClaimRequest,
  apiKeyId: string
): Promise<APIResponse<WarrantyClaimResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('warranty_claim');

    const prompt = `You are an expert warranty claims analyst specializing in construction warranty evaluation and resolution.

LEARNING CONTEXT:
- Total warranty analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze warranty claim:

${request.claimId ? `CLAIM ID: ${request.claimId}` : ''}
JOB ID: ${request.jobId}
ISSUE DESCRIPTION: ${request.issueDescription}
ISSUE TYPE: ${request.issueType}
JOB COMPLETION DATE: ${request.jobCompletionDate}
WARRANTY PERIOD: ${request.warrantyPeriod} months
${request.contractorId ? `CONTRACTOR ID: ${request.contractorId}` : ''}

Evaluate claim validity, determine likely cause, assess contractor responsibility, and recommend resolution.

Respond with valid JSON in this exact format:
{
  "claimValidity": "valid",
  "validityScore": 85,
  "analysis": {
    "withinWarranty": true,
    "issueType": "Workmanship defect",
    "likelyCause": "Improper installation technique",
    "contractorFault": "yes"
  },
  "recommendations": [
    "Claim is valid - contractor should repair at no cost",
    "Document issue thoroughly for future reference"
  ],
  "estimatedResolutionCost": {
    "min": 850,
    "max": 1500
  },
  "confidenceScore": 87
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const claim: WarrantyClaimResponse = JSON.parse(response);

    claim.confidenceScore = Math.min(100, claim.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'warranty_claim',
      timestamp: new Date(),
      prediction: claim,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'warranty_claim', responseTime, 200, {
      jobId: request.jobId,
      claimValidity: claim.claimValidity
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      claim,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: claim.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'warranty_claim', responseTime, 500);

    return createAPIResponse<WarrantyClaimResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze warranty claim',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

