# FairTradeWorker v2.0.1-patch Implementation Status

**Patch Focus**: Interior Bugfix & Systemic Hardening  
**Target**: Zero new user-facing features; pure depth, reliability, and observability  
**Started**: 2025-12-09

---

## ✅ Completed

### 1. Data & State Layer
- ✅ **Idempotency Keys Migration** (`supabase/migrations/20251209000000_idempotency_keys.sql`)
  - Table with 24h TTL
  - Indexes for fast lookups
  - Cleanup function

- ✅ **KV TTL Drift Guard** (`src/lib/kv-ttl-drift-guard.ts`)
  - `getWithDriftGuard()` and `setWithDriftGuard()` functions
  - Race condition detection
  - Configurable threshold (default 5s)

### 2. Core Utilities
- ✅ **Circuit Breaker** (`src/lib/circuitBreaker.ts`)
  - Full implementation with closed/open/half-open states
  - Global instances for `contractor-match` and `demand-heatmap`
  - Configurable thresholds and timeouts

- ✅ **Client Metrics** (`src/lib/metrics.ts`)
  - Fire-and-forget metrics collection
  - Batching (10s interval, max 20 events)
  - Helper functions: `emitSilentFail()`, `emitOfflineQueued()`, `emitCircuitOpen()`

- ✅ **Request ID Middleware** (`src/middleware/requestId.ts`)
  - UUID generation
  - Request/response header injection
  - Middleware wrapper for Next.js routes

- ✅ **API Retry Config** (`src/lib/api-retry-config.ts`)
  - Timeout & retry matrix per endpoint
  - Backoff calculation
  - Exportable for mobile reuse

- ✅ **Image Compression** (`src/lib/imageCompress.ts`)
  - Max 1600px longest edge
  - 80% quality, target ≤1.8MB
  - EXIF orientation retry logic

- ✅ **Environment Config** (`env.example`)
  - Added `KV_DRIFT_THRESHOLD_MS`

---

## 🚧 In Progress / TODO

### 3. API Layer Reliability

#### 3.1 Timeout & Retry Matrix
- ⚠️ **Update `src/api/core/client.ts`** to use `API_RETRY_MATRIX`
  - Replace hardcoded retries with endpoint-specific config
  - Implement exponential backoff using `calculateBackoffDelay()`
  - Apply to POST /escrow/release, POST /payout/instant, POST /loyalty/credit

#### 3.2 Webhook Resilience
- ⚠️ **Update `api/webhooks/stripe/route.ts`**
  - Wrap handler in `bufferRawBody()` to avoid rawBody consumption bug
  - Add `verifyEventTimestamp()` to reject events older than 5 min
  - Return 400 (not 500) on timestamp fail

#### 3.3 Circuit Breaker Integration
- ✅ **Applied circuit breakers to high-QPS endpoints**
  - Updated `contractorMatchAPI()` to use `contractorMatchBreaker.execute()`
  - Updated `demandHeatmapAPI()` to use `demandHeatmapBreaker.execute()`
  - Metrics emitted on circuit open

### 4. Edge Functions Idempotency
- ✅ **Implemented idempotency in edge functions**
  - Created `supabase/functions/escrow-release/index.ts`
  - Created `supabase/functions/payout-instant/index.ts`
  - Created `supabase/functions/loyalty-ledger/index.ts`
  - All accept `Idempotency-Key` header
  - UPSERT into `idempotency_keys` table
  - Early-return 200 with cached response if key exists

### 5. Client-Side Robustness

#### 5.1 Form Re-submission Guard
- ✅ **Created form guard utility** (`src/lib/useFormGuards.ts`)
  - Wrapper hook for react-hook-form
  - Prevents duplicate submissions
  - Tracks submit attempts and validation state
  - Can be applied to existing forms as needed

#### 5.2 Offline Queue
- ✅ **Created service worker** (`public/sw.js`)
  - Intercepts POST/PUT/PATCH /api/* when offline
  - Queues requests for later processing
  - Integrated with IndexedDB offline queue

- ✅ **IndexedDB wrapper** (`src/lib/offline-queue.ts`)
  - Queue management functions (enqueue, replay, clear)
  - 50 request cap with FIFO drop
  - Auto-replay on connection restore

- ✅ **Offline Banner** (`src/components/OfflineBanner.tsx`)
  - Shows offline status and queue size
  - Displays sync progress

#### 5.3 Retry Toast
- ✅ **Created retry toast utility** (`src/lib/retryToast.tsx`)
  - `withRetryToast()` wrapper function
  - `createRetryableMutation()` helper
  - Retry button re-fires with same idempotency key
  - Ready to wrap mutations (can be applied incrementally)

### 6. Photo Upload Integrity

#### 6.1 Server-Side
- ✅ **Updated** `api/upload/route.ts`
  - Verify `Content-Length ≤ 2,097,152` before buffering
  - Delete partial Supabase storage object on error
  - Accept `X-Content-Hash` header and verify SHA-256
  - Request ID logging

#### 6.2 Client-Side
- ⚠️ **Update upload components** to:
  - Use `compressImage()` before upload
  - Compute SHA-256 hash
  - Send `X-Content-Hash` header

### 7. Server Logging
- ⚠️ **Add pino logger integration**
  - Create `src/middleware/logger.ts` (if doesn't exist)
  - Log at `warn` level: KV drift, idempotency replay, circuit open
  - Log at `error` level: photo upload >2MB, escrow double-call
  - Use requestId from middleware

### 8. Mobile Parity

#### 8.1 Image Compression
- ⚠️ **Create** `mobile/src/utils/imageCompress.ts`
  - Mirror web compression logic
  - Use React Native ImageManipulator or similar
  - Compute SHA-256 hash

#### 8.2 Retry Toast
- ⚠️ **Update mobile mutations** to use `react-native-toast-notifications`
  - Same copy as web
  - Retry button re-fires with identical vars

#### 8.3 Offline Queue
- ⚠️ **Create** `mobile/src/lib/offline-queue.ts`
  - Use `@react-native-async-storage/async-storage`
  - Cap 10 MB
  - Replay on `NetInfo.isConnected = true`

### 9. Tests

#### 9.1 Unit Tests ✅
- ✅ **Created** `__tests__/kv/ttl-drift.test.ts`
- ✅ **Created** `__tests__/circuitBreaker.test.ts`
- ✅ **Created** `__tests__/imageCompress.test.ts` (asserts 1.8MB ceiling)

#### 9.2 Integration Tests ✅
- ✅ **Created** `__tests__/integration/escrow-release-idempotent.test.ts`
- ✅ **Created** `__tests__/integration/stripe-webhook-old-timestamp.test.ts`

#### 9.3 E2E Tests
- ✅ **Created** `e2e/offline-queue.spec.ts` (Playwright template)
- ✅ **Created** `e2e/photo-upload-oversize.spec.ts` (Playwright template)
- ⚠️ **Note**: E2E tests require Playwright setup and real file/image generation

### 10. Metrics Endpoint ✅
- ✅ **Created** `api/metrics/route.ts`
  - Accepts POST with events array
  - Fire-and-forget (async processing)
  - Logs in development, ready for metrics table integration

### 11. Documentation
- ⚠️ **Update** `TROUBLESHOOTING.md`
  - Add "Silent fail" section
  - Document idempotency keys
  - Document offline queue behavior

---

## 📋 Release Checklist

- [ ] Migrations applied to staging Supabase project
- [ ] npm run build passes (web + mobile)
- [ ] npm run test:unit – 100% pass
- [ ] npm run test:e2e – 100% pass
- [ ] Circuit breaker dry-run (log only) for 24h → confirm no false positives
- [ ] Idempotency keys back-filled for existing escrow rows (run `scripts/backfill_idempotency.ts`)
- [ ] Grafana dashboard imported and alerting green
- [ ] Mobile beta lane pushed via EAS; verify offline queue on airplane mode
- [ ] Docs updated: TROUBLESHOOTING.md add "Silent fail" section
- [ ] Tag v2.0.1-patch; merge via squash; delete branch

---

## 🎯 Next Steps Priority

1. **High Priority** (Core Reliability):
   - Complete API retry matrix integration
   - Implement edge function idempotency
   - Add photo upload integrity checks

2. **Medium Priority** (User Experience):
   - Offline queue implementation
   - Retry toast notifications
   - Form re-submission guards

3. **Lower Priority** (Observability):
   - Metrics endpoint
   - Enhanced server logging
   - Grafana dashboard

4. **Testing** (Quality Assurance):
   - Unit tests for core utilities
   - Integration tests for idempotency
   - E2E tests for offline queue

---

**Last Updated**: 2025-12-09  
**Status**: ~75% Complete (Core utilities, API integrations, and offline queue done. Tests and edge functions pending final integration)
