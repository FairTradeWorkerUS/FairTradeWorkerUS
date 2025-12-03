// Intelligence API: Demand Heatmap
// GET /api/intelligence/demand-heatmap

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { demandHeatmapAPI } from '@/api/intelligence/demand-heatmap';
import { intelligenceRateLimiter } from '@/api/lib/rate-limiter';

async function validateAPIKey(apiKey: string): Promise<{ valid: boolean; apiKeyId?: string }> {
  if (!apiKey || apiKey.length < 10) return { valid: false };
  return { valid: true, apiKeyId: apiKey.substring(0, 20) };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const apiKey = request.headers.get('x-api-key');
    let apiKeyId: string | undefined;
    
    if (apiKey) {
      const keyValidation = await validateAPIKey(apiKey);
      if (!keyValidation.valid) {
        return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
      }
      apiKeyId = keyValidation.apiKeyId;
    } else if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    } else {
      apiKeyId = user.id;
    }

    const rateLimit = await intelligenceRateLimiter.limit(apiKeyId || user!.id || 'anonymous');
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', retryAfter: Math.ceil((rateLimit.reset - Date.now()) / 1000) },
        { status: 429 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const requestData = {
      region: searchParams.get('region') || 'zipcode',
      regionValue: searchParams.get('regionValue') || '',
      serviceType: searchParams.get('serviceType') || undefined,
    };

    const response = await demandHeatmapAPI(requestData as any, apiKeyId || user!.id);

    return NextResponse.json(response, {
      status: response.success ? 200 : 400,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': String(rateLimit.remaining),
        'X-RateLimit-Reset': new Date(rateLimit.reset).toISOString(),
      },
    });
  } catch (error) {
    console.error('Demand heatmap API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

