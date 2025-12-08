// Enterprise CRM - HTTP Client
// v2.2.0-400K-CRUISE-CONTROL
// Enhanced HTTP client with retries, timeouts, and interceptors

export interface RequestConfig {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

export interface Response<T = any> {
  status: number;
  statusText: string;
  headers: Headers;
  data: T;
}

export type RequestInterceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
export type ResponseInterceptor = (response: Response) => Response | Promise<Response>;

/**
 * HTTP Client
 * Enhanced HTTP client with interceptors, retries, and error handling
 */
export class HttpClient {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor(baseURL: string = '', defaultHeaders: Record<string, string> = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = defaultHeaders;
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Make HTTP request
   */
  async request<T = any>(url: string, config: RequestConfig = {}): Promise<Response<T>> {
    const mergedConfig = await this.applyRequestInterceptors({
      method: 'GET',
      headers: { ...this.defaultHeaders },
      timeout: 5000,
      retries: 0,
      retryDelay: 1000,
      ...config,
    });

    const fullURL = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    let lastError: Error | null = null;
    let attempt = 0;

    while (attempt <= mergedConfig.retries!) {
      try {
        const controller = new AbortController();
        const timeoutId = mergedConfig.timeout
          ? setTimeout(() => controller.abort(), mergedConfig.timeout)
          : null;

        const fetchConfig: RequestInit = {
          method: mergedConfig.method,
          headers: mergedConfig.headers,
          signal: controller.signal,
        };

        if (mergedConfig.body) {
          if (typeof mergedConfig.body === 'string') {
            fetchConfig.body = mergedConfig.body;
          } else {
            fetchConfig.body = JSON.stringify(mergedConfig.body);
            fetchConfig.headers = {
              ...fetchConfig.headers,
              'Content-Type': 'application/json',
            };
          }
        }

        const response = await fetch(fullURL, fetchConfig);

        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        const data = await response.json().catch(() => null);

        const httpResponse: Response<T> = {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
          data: data as T,
        };

        return await this.applyResponseInterceptors(httpResponse);
      } catch (error: any) {
        lastError = error;
        attempt++;

        if (attempt <= mergedConfig.retries!) {
          const delay = mergedConfig.retryDelay! * Math.pow(2, attempt - 1);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError || new Error('Request failed');
  }

  /**
   * GET request
   */
  async get<T = any>(url: string, config?: RequestConfig): Promise<Response<T>> {
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  /**
   * POST request
   */
  async post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<Response<T>> {
    return this.request<T>(url, { ...config, method: 'POST', body: data });
  }

  /**
   * PUT request
   */
  async put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<Response<T>> {
    return this.request<T>(url, { ...config, method: 'PUT', body: data });
  }

  /**
   * DELETE request
   */
  async delete<T = any>(url: string, config?: RequestConfig): Promise<Response<T>> {
    return this.request<T>(url, { ...config, method: 'DELETE' });
  }

  /**
   * Apply request interceptors
   */
  private async applyRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
    let processedConfig = config;
    for (const interceptor of this.requestInterceptors) {
      processedConfig = await interceptor(processedConfig);
    }
    return processedConfig;
  }

  /**
   * Apply response interceptors
   */
  private async applyResponseInterceptors(response: Response): Promise<Response> {
    let processedResponse = response;
    for (const interceptor of this.responseInterceptors) {
      processedResponse = await interceptor(processedResponse);
    }
    return processedResponse;
  }
}
