// Tests & Mocks - Mock API Server
// v2.2.0-400K-CRUISE-CONTROL
// MSW-based mock server for testing

// MSW Mock Server - placeholder for now
// In production, install: npm install msw
// import { setupServer } from 'msw/node';
// import { rest } from 'msw';

/**
 * Mock API Server
 * Provides mock responses for API endpoints during testing
 */
export class MockAPIServer {
  private server: any; // ReturnType<typeof setupServer>;

  constructor() {
    // this.server = setupServer();
    this.server = {};
  }

  /**
   * Start mock server
   */
  start(): void {
    this.server.listen({ onUnhandledRequest: 'error' });
  }

  /**
   * Stop mock server
   */
  stop(): void {
    this.server.close();
  }

  /**
   * Reset handlers
   */
  reset(): void {
    this.server.resetHandlers();
  }

  /**
   * Register mock handlers
   */
  registerHandlers(handlers: any[]): void {
    this.server.use(...handlers);
  }

  /**
   * Get default handlers for common endpoints
   */
  getDefaultHandlers() {
    return [
      // Accounts - placeholder handlers
      // In production, use MSW rest handlers
      /*
      rest.get('/api/accounts/:id', (req, res, ctx) => {
        return res(
          ctx.json({
            id: req.params.id,
            type: 'COMMERCIAL',
            annualRevenue: 1000000,
          })
        );
      }),

      // Invoices
      rest.post('/api/invoices', (req, res, ctx) => {
        return res(
          ctx.json({
            id: crypto.randomUUID(),
            status: 'draft',
          })
        );
      }),

      // Payments
      rest.post('/api/payments', (req, res, ctx) => {
        return res(
          ctx.json({
            id: crypto.randomUUID(),
            status: 'processing',
          })
        );
      }),

      // Sagas
      rest.post('/api/sagas/:flow', (req, res, ctx) => {
        return res(
          ctx.json({
            success: true,
            sagaId: crypto.randomUUID(),
          })
        );
      }),
      */
    ];
  }
}
