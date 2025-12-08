// LIGHTSPEED: Shared warm handler for all edge functions
// Add this to the top of each edge function to support pre-warming

export function handleWarmRequest(req: Request): Response | null {
  // Check if this is a warm request
  if (req.url.includes('/__warm') || req.headers.get('x-warm-request') === 'true') {
    return new Response('warmed', {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'X-Warmed': 'true',
        'X-Response-Time': '0ms',
      },
    });
  }
  
  return null; // Not a warm request, continue normally
}
