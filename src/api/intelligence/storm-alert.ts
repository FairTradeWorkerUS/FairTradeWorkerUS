import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface StormAlertRequest {
  region: string;
  zipCodes?: string[];
  eventType?: 'hurricane' | 'tornado' | 'hail' | 'wind' | 'flood' | 'wildfire';
  forecastDays?: number;
}

export interface StormAlertResponse {
  alerts: Array<{
    zipCode: string;
    city: string;
    state: string;
    eventType: string;
    severity: 'minor' | 'moderate' | 'severe' | 'catastrophic';
    probability: number;
    expectedDate: string;
    estimatedDamage: { min: number; max: number };
    demandSurge: number;
    opportunityScore: number;
  }>;
  recommendations: string[];
  preparationActions: string[];
  confidenceScore: number;
}

export async function stormAlertAPI(
  request: StormAlertRequest,
  apiKeyId: string
): Promise<APIResponse<StormAlertResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('storm_alert');

    const prompt = `You are an expert meteorologist and disaster response analyst specializing in home services demand prediction.

LEARNING CONTEXT:
- Total storm analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Analyze storm/weather events and predict demand surge:

REGION: ${request.region}
${request.zipCodes && request.zipCodes.length > 0 ? `ZIP CODES: ${request.zipCodes.join(', ')}` : ''}
${request.eventType ? `EVENT TYPE: ${request.eventType}` : 'All weather events'}
${request.forecastDays ? `FORECAST DAYS: ${request.forecastDays}` : '7 days'}

Predict upcoming weather events, damage potential, and resulting demand surge for home services.

Respond with valid JSON in this exact format:
{
  "alerts": [
    {
      "zipCode": "78701",
      "city": "Austin",
      "state": "TX",
      "eventType": "hail",
      "severity": "severe",
      "probability": 0.85,
      "expectedDate": "2026-01-15",
      "estimatedDamage": {
        "min": 5000000,
        "max": 15000000
      },
      "demandSurge": 3.2,
      "opportunityScore": 92
    }
  ],
  "recommendations": [
    "Pre-position crews in Austin area",
    "Stock roofing materials"
  ],
  "preparationActions": [
    "Contact insurance adjusters",
    "Prepare emergency response teams"
  ],
  "confidenceScore": 88
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const alert: StormAlertResponse = JSON.parse(response);

    alert.confidenceScore = Math.min(100, alert.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'storm_alert',
      timestamp: new Date(),
      prediction: alert,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'storm_alert', responseTime, 200, {
      region: request.region,
      eventType: request.eventType
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      alert,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: alert.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'storm_alert', responseTime, 500);

    return createAPIResponse<StormAlertResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to analyze storm alerts',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

