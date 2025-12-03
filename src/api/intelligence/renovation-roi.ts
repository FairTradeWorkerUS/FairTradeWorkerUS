import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface RenovationROIRequest {
  projectType: string;
  estimatedCost: number;
  propertyValue: number;
  location: { zipCode: string; state: string };
  projectScope?: string;
}

export interface RenovationROIResponse {
  roi: number; // percentage
  paybackPeriod: { min: number; max: number; unit: 'years' };
  valueIncrease: { min: number; max: number };
  marketComparison: {
    averageROI: number;
    position: 'below-average' | 'average' | 'above-average';
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function renovationROIAPI(
  request: RenovationROIRequest,
  apiKeyId: string
): Promise<APIResponse<RenovationROIResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('renovation_roi');

    const prompt = `You are an expert real estate investment analyst specializing in renovation ROI and property value analysis.

LEARNING CONTEXT:
- Total ROI analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Calculate renovation ROI:

PROJECT TYPE: ${request.projectType}
ESTIMATED COST: $${request.estimatedCost}
PROPERTY VALUE: $${request.propertyValue}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.projectScope ? `PROJECT SCOPE: ${request.projectScope}` : ''}

Calculate return on investment, payback period, value increase, and compare to market averages.

Respond with valid JSON in this exact format:
{
  "roi": 125.5,
  "paybackPeriod": {
    "min": 0.8,
    "max": 1.2,
    "unit": "years"
  },
  "valueIncrease": {
    "min": 15000,
    "max": 22000
  },
  "marketComparison": {
    "averageROI": 110.0,
    "position": "above-average"
  },
  "recommendations": [
    "Excellent ROI - proceed with project",
    "Consider timing to maximize market impact"
  ],
  "confidenceScore": 88
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const roi: RenovationROIResponse = JSON.parse(response);

    roi.confidenceScore = Math.min(100, roi.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'renovation_roi',
      timestamp: new Date(),
      prediction: roi,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'renovation_roi', responseTime, 200, {
      projectType: request.projectType,
      location: request.location
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      roi,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: roi.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'renovation_roi', responseTime, 500);

    return createAPIResponse<RenovationROIResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to calculate renovation ROI',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

