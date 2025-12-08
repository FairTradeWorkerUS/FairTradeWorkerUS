// Service Worker for Offline Queue
// Intercepts POST /api/* requests when offline and queues them

const CACHE_NAME = 'ftw-offline-v1';
const QUEUE_URL = '/api/offline-queue'; // Placeholder - actual queue handled client-side

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only intercept POST/PUT/PATCH requests to /api/* when offline
  if (
    (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') &&
    url.pathname.startsWith('/api/')
  ) {
    // Check if offline using navigator.onLine or network status
    if (!self.navigator.onLine) {
      event.respondWith(handleOfflineRequest(request));
      return;
    }
  }
  
  // Use network-first strategy for other requests
  event.respondWith(networkFirst(request));
});

async function handleOfflineRequest(request) {
  try {
    // Clone request to read body
    const clonedRequest = request.clone();
    const body = await clonedRequest.text();

    // Queue the request in IndexedDB (client-side)
    // Send message to client to queue the request
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({
        type: 'OFFLINE_REQUEST',
        data: {
          url: request.url,
          method: request.method,
          headers: Object.fromEntries(request.headers.entries()),
          body,
        },
      });
    });

    // Return response indicating request was queued
    return new Response(
      JSON.stringify({
        queued: true,
        message: 'Request queued for later processing',
      }),
      {
        status: 202, // Accepted
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: 'Failed to queue offline request',
      }),
      {
        status: 503, // Service Unavailable
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    // Return offline response
    return new Response(
      JSON.stringify({
        error: 'You are offline. Please check your connection.',
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}
