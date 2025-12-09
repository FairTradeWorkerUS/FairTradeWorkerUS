// Compatibility layer for Next.js types in Vercel serverless functions
// This allows API routes to use NextRequest/NextResponse without installing Next.js

export interface NextRequest extends Request {
  headers: Headers;
  url: string;
  method: string;
  json(): Promise<any>;
  text(): Promise<string>;
  formData(): Promise<FormData>;
}

export class NextResponse extends Response {
  static json(body: any, init?: ResponseInit): NextResponse {
    return new NextResponse(JSON.stringify(body), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  }

  static text(body: string, init?: ResponseInit): NextResponse {
    return new NextResponse(body, {
      ...init,
      headers: {
        'Content-Type': 'text/plain',
        ...init?.headers,
      },
    });
  }
}

// Helper to convert standard Request to NextRequest-like interface
export function createNextRequest(request: Request): NextRequest {
  return request as unknown as NextRequest;
}

