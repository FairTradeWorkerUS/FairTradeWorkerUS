import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface AROverlayRequest {
  imageUrl: string;
  overlayType: 'measurements' | 'materials' | 'work-areas' | 'damage-markup';
  jobType?: string;
}

export interface AROverlayResponse {
  overlayData: {
    annotations: Array<{
      type: string;
      coordinates: { x: number; y: number; width?: number; height?: number };
      label: string;
      value?: string;
    }>;
    measurements?: Array<{
      label: string;
      value: number;
      unit: string;
      coordinates: { x1: number; y1: number; x2: number; y2: number };
    }>;
  };
  recommendations: string[];
  confidenceScore: number;
}

export async function arOverlayAPI(
  request: AROverlayRequest,
  apiKeyId: string
): Promise<APIResponse<AROverlayResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('ar_overlay');

    const prompt = `You are an expert AR/computer vision specialist generating overlay annotations for construction images.

LEARNING CONTEXT:
- Total AR overlays: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Generate AR overlay:

IMAGE URL: ${request.imageUrl}
OVERLAY TYPE: ${request.overlayType}
${request.jobType ? `JOB TYPE: ${request.jobType}` : ''}

Generate overlay annotations, measurements, and markup data for AR visualization.

Respond with valid JSON in this exact format:
{
  "overlayData": {
    "annotations": [
      {
        "type": "damage",
        "coordinates": {
          "x": 120,
          "y": 85,
          "width": 45,
          "height": 30
        },
        "label": "Water damage",
        "value": "Severe"
      }
    ],
    "measurements": [
      {
        "label": "Roof area",
        "value": 1200,
        "unit": "sq ft",
        "coordinates": {
          "x1": 10,
          "y1": 20,
          "x2": 90,
          "y2": 80
        }
      }
    ]
  },
  "recommendations": [
    "Mark all damage areas for contractor review",
    "Add material quantity annotations"
  ],
  "confidenceScore": 79
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const overlay: AROverlayResponse = JSON.parse(response);

    overlay.confidenceScore = Math.min(100, overlay.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'ar_overlay',
      timestamp: new Date(),
      prediction: overlay,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'ar_overlay', responseTime, 200, {
      overlayType: request.overlayType,
      jobType: request.jobType
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      overlay,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: overlay.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'ar_overlay', responseTime, 500);

    return createAPIResponse<AROverlayResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to generate AR overlay',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

