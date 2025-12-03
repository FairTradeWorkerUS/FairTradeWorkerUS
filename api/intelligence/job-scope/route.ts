// Intelligence API: Job Scope
// POST /api/intelligence/job-scope

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { jobScopeAPI } from '@/api/intelligence/job-scope';
import { intelligenceRateLimiter } from '@/api/lib/rate-limiter';

// Simple API key validation (in production, use proper key management)
async function validateAPIKey(apiKey: string): Promise<{ valid: boolean; apiKeyId?: string }> {
  // TODO: Implement proper API key validation with database lookup
  // For now, accept any non-empty key
  if (!apiKey || apiKey.length < 10) {
    return { valid: false };
  }
  return { valid: true, apiKeyId: apiKey.substring(0, 20) };
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication (user or API key)
    const user = await getAuthenticatedUser(request);
    const apiKey = request.headers.get('x-api-key');
    
    let apiKeyId: string | undefined;
    
    if (apiKey) {
      const keyValidation = await validateAPIKey(apiKey);
      if (!keyValidation.valid) {
        return NextResponse.json(
          { error: 'Invalid API key' },
          { status: 401 }
        );
      }
      apiKeyId = keyValidation.apiKeyId;
    } else if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Provide API key or user authentication.' },
        { status: 401 }
      );
    } else {
      // For user requests, create/use their API key
      apiKeyId = user.id; // Simplified - in production, generate actual API keys
    }

    // Rate limiting
    const rateLimit = await intelligenceRateLimiter.limit(apiKeyId || user?.id || 'anonymous');
    if (!rateLimit.success) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          retryAfter: Math.ceil((rateLimit.reset - Date.now()) / 1000)
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const response = await jobScopeAPI(body, apiKeyId || user!.id);

    return NextResponse.json(response, {
      status: response.success ? 200 : 400,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': String(rateLimit.remaining),
        'X-RateLimit-Reset': new Date(rateLimit.reset).toISOString(),
      },
    });
  } catch (error) {
    console.error('Job scope API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

