# LIGHTSPEED Command Cheat Sheet

Quick reference for profiling, testing, and optimizing performance.

---

## Local Development

```bash
# Run with edge simulation (if using Next.js)
nx serve --configuration=edge

# Standard dev server
npm run dev
```

---

## Performance Profiling

### Lighthouse (Client-to-Glass)
```bash
# Profile full page load
npx lighthouse http://localhost:5000 \
  --throttling.cpuSlowdownMultiplier=1 \
  --chrome-flags="--disable-extensions" \
  --output=html \
  --output-path=./lighthouse-report.html

# Focus on FCP/TTI
npx lighthouse http://localhost:5000 \
  --only-categories=performance \
  --throttling.cpuSlowdownMultiplier=1
```

### Stress Test Cold Starts
```bash
# Test edge function cold starts
npx autocannon -c 100 -d 30 \
  https://your-project.supabase.co/functions/v1/escrow-release/__warm

# Test API endpoints
npx autocannon -c 50 -d 20 \
  http://localhost:5000/api/health
```

### Watch Deploy Live
```bash
# Vercel
vercel inspect --wait

# Supabase
supabase functions logs escrow-release --follow
```

---

## Mobile Delta Updates

```bash
# View update status (Expo)
expo-updates:view

# Check update manifest
npx expo-updates:check
```

---

## Build Optimizations

### Font Optimization
```bash
# Subset fonts (requires glyphhanger)
bash scripts/optimize-fonts.sh

# Or manually with pyftsubset
pyftsubset fonts/nunito-sans-500.woff2 \
  --unicodes="U+0020-00FF,U+0100-017F,U+20A0-20CF" \
  --flavor=woff2 \
  --output-file=public/fonts/nunito-sans-500-subset.woff2
```

### Bundle Analysis
```bash
# Analyze bundle size
npm run build
npx vite-bundle-visualizer

# Check chunk sizes
ls -lh dist/chunks/
```

---

## Deployment Pipeline

```bash
# Run LIGHTSPEED pipeline locally
bash scripts/deploy-lightspeed.sh

# Test individual phases
# Phase 1: Build
npm run build

# Phase 2: Test
npm run test -- --threads=8
npm run lint -- --cache

# Phase 3: Deploy
vercel deploy --prebuilt
```

---

## Monitoring & Debugging

### Check Health Metrics
```bash
# Get current health status
curl http://localhost:5000/api/health | jq

# Check specific metric
curl http://localhost:5000/api/health | jq '.lightspeed'
```

### View Latency Metrics
```typescript
// In browser console
import { getLatencyMonitor } from '@/lib/lightspeed/latency-monitor';
const monitor = getLatencyMonitor();
console.log(monitor.getMeasurements());
console.log('Total:', monitor.getTotalLatency(), 'ms');
```

### Edge Function Warm Status
```bash
# Check if function is warm
curl -X POST https://your-project.supabase.co/functions/v1/escrow-release/__warm

# Should return: "warmed" with X-Warmed: true header
```

---

## Quick Performance Checks

```bash
# Check bundle sizes
npm run build && du -sh dist/*

# Check image optimization
# Use image-optimizer.ts helpers in code

# Verify prefetch is working
# Open DevTools → Network tab → Filter "Prefetch"
# Should see prefetch requests on link hover
```

---

## Troubleshooting

### Deploy Exceeds 120s
```bash
# Check which phase is slow
bash -x scripts/deploy-lightspeed.sh

# Profile build time
time npm run build

# Profile test time
time npm run test
```

### Cold Starts > 500ms
```bash
# Verify pre-warming is active
# Check browser console for "[LIGHTSPEED] Pre-warmed" logs

# Manually trigger warm
curl -X POST https://edge-function-url/__warm
```

### Client-to-Glass > 100ms
```bash
# Check latency breakdown
# Open DevTools → Performance → Record page load
# Look for:
# - DNS + TLS: ≤20ms
# - Edge function: ≤30ms
# - Postgres query: ≤20ms
# - React render: ≤20ms
# - Client hydrate: ≤10ms
```

---

**Quick Tip**: All LIGHTSPEED utilities are in `src/lib/lightspeed/`. Check individual files for detailed usage.
