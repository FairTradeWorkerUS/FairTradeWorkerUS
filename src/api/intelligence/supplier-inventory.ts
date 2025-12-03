import { intelligenceDB, createAPIResponse } from '@/lib/intelligence-db';
import type { APIResponse, LearningFeedback } from '@/types/intelligence-api';

export interface SupplierInventoryRequest {
  materialCategory: string;
  specificMaterial?: string;
  location: { zipCode: string; state: string };
  quantity?: number;
}

export interface SupplierInventoryResponse {
  suppliers: Array<{
    name: string;
    location: string;
    availableQuantity: number;
    price: number;
    leadTime: { min: number; max: number; unit: 'days' };
    rating: number;
  }>;
  recommendations: string[];
  bestOption: {
    supplier: string;
    reason: string;
  };
  confidenceScore: number;
}

export async function supplierInventoryAPI(
  request: SupplierInventoryRequest,
  apiKeyId: string
): Promise<APIResponse<SupplierInventoryResponse>> {
  const startTime = Date.now();
  const predictionId = `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const learningContext = await intelligenceDB.getLearningContext('supplier_inventory');

    const prompt = `You are an expert supply chain analyst specializing in construction material supplier networks.

LEARNING CONTEXT:
- Total supplier analyses: ${learningContext.totalPredictions}
- Current accuracy: ${(learningContext.avgAccuracy * 100).toFixed(1)}%
- Confidence adjustment: ${learningContext.confidenceAdjustment}x

Find suppliers with inventory:

MATERIAL CATEGORY: ${request.materialCategory}
${request.specificMaterial ? `SPECIFIC MATERIAL: ${request.specificMaterial}` : ''}
LOCATION: ${request.location.zipCode}, ${request.location.state}
${request.quantity ? `QUANTITY NEEDED: ${request.quantity}` : ''}

Identify available suppliers, their inventory levels, pricing, lead times, and ratings.

Respond with valid JSON in this exact format:
{
  "suppliers": [
    {
      "name": "ABC Supply Co",
      "location": "Austin, TX",
      "availableQuantity": 5000,
      "price": 45.50,
      "leadTime": {
        "min": 1,
        "max": 3,
        "unit": "days"
      },
      "rating": 4.6
    }
  ],
  "recommendations": [
    "Order from ABC Supply Co for best price and availability"
  ],
  "bestOption": {
    "supplier": "ABC Supply Co",
    "reason": "Best combination of price, availability, and lead time"
  },
  "confidenceScore": 83
}`;

    const response = await window.spark.llm(prompt, 'gpt-4o', true);
    const inventory: SupplierInventoryResponse = JSON.parse(response);

    inventory.confidenceScore = Math.min(100, inventory.confidenceScore * learningContext.confidenceAdjustment);

    const feedback: LearningFeedback = {
      id: `fb_${Date.now()}`,
      predictionId,
      endpoint: 'supplier_inventory',
      timestamp: new Date(),
      prediction: inventory,
      learningContext: {
        totalPredictions: learningContext.totalPredictions,
        avgAccuracy: learningContext.avgAccuracy,
        confidenceAdjustment: learningContext.confidenceAdjustment
      }
    };

    await intelligenceDB.saveLearningFeedback(feedback);
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'supplier_inventory', responseTime, 200, {
      materialCategory: request.materialCategory,
      location: request.location
    });

    const rateLimitInfo = await intelligenceDB.getRateLimitInfo(apiKeyId);

    return createAPIResponse(
      true,
      inventory,
      undefined,
      {
        totalPredictions: learningContext.totalPredictions,
        currentAccuracy: learningContext.avgAccuracy,
        confidenceScore: inventory.confidenceScore
      },
      {
        callsUsed: rateLimitInfo.limit - rateLimitInfo.remaining,
        callsRemaining: rateLimitInfo.remaining,
        resetDate: rateLimitInfo.resetAt.toISOString()
      }
    );
  } catch (error) {
    const responseTime = Date.now() - startTime;
    await intelligenceDB.recordAPIUsage(apiKeyId, 'supplier_inventory', responseTime, 500);

    return createAPIResponse<SupplierInventoryResponse>(
      false,
      undefined,
      {
        code: 'ANALYSIS_FAILED',
        message: 'Failed to find supplier inventory',
        details: error instanceof Error ? error.message : 'Unknown error'
      }
    );
  }
}

