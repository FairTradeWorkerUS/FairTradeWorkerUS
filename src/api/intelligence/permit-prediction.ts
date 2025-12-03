import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface PermitPredictionRequest {
  jobType: string;
  location: { zipCode: string; state: string; city?: string };
  scope: {
    squareFootage?: number;
    structural: boolean;
    electrical: boolean;
    plumbing: boolean;
    hvac: boolean;
  };
  propertyType?: 'residential' | 'commercial';
}

export interface PermitPredictionResponse {
  permitRequired: boolean;
  permitTypes: string[];
  estimatedCost: { min: number; max: number };
  estimatedProcessingTime: { min: number; max: number; unit: 'days' };
  requirements: string[];
  recommendations: string[];
  confidenceScore: number;
}

export async function permitPredictionAPI(
  request: PermitPredictionRequest,
  apiKeyId: string
): Promise<APIResponse<PermitPredictionResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('permit_prediction');

    const prompt = `You are an expert building code and permit specialist with knowledge of jurisdiction-specific requirements.

LEARNING CONTEXT:
- Total permit analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Predict permit requirements:

JOB TYPE: ${request.jobType}
LOCATION: ${request.location.zipCode}, ${request.location.state}${request.location.city ? `, ${request.location.city}` : ''}
${request.scope.squareFootage ? `SQUARE FOOTAGE: ${request.scope.squareFootage}` : ''}
STRUCTURAL: ${request.scope.structural}
ELECTRICAL: ${request.scope.electrical}
PLUMBING: ${request.scope.plumbing}
HVAC: ${request.scope.hvac}
${request.propertyType ? `PROPERTY TYPE: ${request.propertyType}` : ''}

Determine if permits are required, what types, estimated costs, processing times, and requirements based on local building codes.

Respond with valid JSON in this exact format:
{
  "permitRequired": true,
  "permitTypes": [
    "Building Permit",
    "Electrical Permit"
  ],
  "estimatedCost": {
    "min": 250,
    "max": 450
  },
  "estimatedProcessingTime": {
    "min": 5,
    "max": 14,
    "unit": "days"
  },
  "requirements": [
    "Architectural drawings",
    "Structural engineering report"
  ],
  "recommendations": [
    "Apply for permits 2 weeks before planned start date",
    "Consider expedited processing for $150 fee"
  ],
  "confidenceScore": 88
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const prediction: PermitPredictionResponse = JSON.parse(response);

    prediction.confidenceScore = Math.min(100, prediction.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'permit_prediction',
      timestamp: new Date(),
      prediction: prediction,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'permit_prediction', responseTime, 200, {
      location: request.location,
      permitRequired: prediction.permitRequired
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      prediction,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: prediction.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'permit_prediction', responseTime, 500);

    return createAPIResponse<PermitPredictionResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to predict permit requirements',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

