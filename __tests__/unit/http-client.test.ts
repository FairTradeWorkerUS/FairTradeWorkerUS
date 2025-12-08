// Tests - Unit: HTTP Client
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpClient } from '@/lib/http/http-client';

describe('HTTP Client', () => {
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = new HttpClient('https://api.example.com');
    vi.clearAllMocks();
  });

  it('should make GET request', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      json: async () => ({ data: 'test' }),
    });

    const response = await httpClient.get('/test');

    expect(response.status).toBe(200);
    expect(response.data).toEqual({ data: 'test' });
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/test',
      expect.objectContaining({ method: 'GET' })
    );
  });

  it('should make POST request with data', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 201,
      statusText: 'Created',
      headers: new Headers(),
      json: async () => ({ id: '123' }),
    });

    const response = await httpClient.post('/test', { name: 'test' });

    expect(response.status).toBe(201);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.example.com/test',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'test' }),
      })
    );
  });

  it('should retry on failure', async () => {
    let attemptCount = 0;
    global.fetch = vi.fn().mockImplementation(() => {
      attemptCount++;
      if (attemptCount < 2) {
        return Promise.reject(new Error('Network error'));
      }
      return Promise.resolve({
        status: 200,
        statusText: 'OK',
        headers: new Headers(),
        json: async () => ({ success: true }),
      });
    });

    const response = await httpClient.get('/test', { retries: 2, retryDelay: 10 });

    expect(response.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('should apply request interceptors', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      json: async () => ({}),
    });

    httpClient.addRequestInterceptor((config) => {
      config.headers!['X-Custom'] = 'value';
      return config;
    });

    await httpClient.get('/test');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'X-Custom': 'value',
        }),
      })
    );
  });
});
