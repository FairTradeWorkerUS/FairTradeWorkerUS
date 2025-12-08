// Request ID Middleware
// Adds X-Request-Id header to all requests for tracing

export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

export function getRequestId(request: Request): string | null {
  return request.headers.get('X-Request-Id') || null;
}

export function setRequestIdHeaders(headers: Headers, requestId: string): void {
  headers.set('X-Request-Id', requestId);
}

/**
 * Middleware function for Next.js/Vercel API routes
 */
export function withRequestId(
  handler: (request: Request, requestId: string) => Promise<Response>
): (request: Request) => Promise<Response> {
  return async (request: Request): Promise<Response> => {
    const requestId = getRequestId(request) || generateRequestId();

    // Call handler with request ID
    const response = await handler(request, requestId);

    // Add request ID to response headers
    response.headers.set('X-Request-Id', requestId);

    return response;
  };
}
