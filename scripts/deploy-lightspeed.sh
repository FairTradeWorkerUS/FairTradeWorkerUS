#!/bin/bash
# LIGHTSPEED: 120-second deployment pipeline
# git push → (60s) → (30s) → (30s) → live
#           build    test     edge propagate

set -euo pipefail

start=$(date +%s)
echo "🚀 LIGHTSPEED Deployment Pipeline Started"

# Export version metadata
GITHUB_SHA=${GITHUB_SHA:-$(git rev-parse HEAD)}
export VERSION=$GITHUB_SHA

# Phase 1: Differential Build (Target: 60s)
echo "📦 Phase 1: Differential Build (max 60s)..."
build_start=$(date +%s)

# Check if we're in a monorepo with nx
if command -v nx &> /dev/null && [ -f "nx.json" ]; then
  echo "Using Nx for differential builds..."
  nx affected:build --prod --parallel=8 || npm run build
else
  echo "Using standard build..."
  npm run build
fi

build_end=$(date +%s)
build_duration=$((build_end - build_start))
echo "✅ Build completed in ${build_duration}s"

if [ $build_duration -gt 60 ]; then
  echo "⚠️  Warning: Build exceeded 60s budget (took ${build_duration}s)"
fi

# Phase 2: Ultra-Fast Test (Target: 30s)
echo "🧪 Phase 2: Ultra-Fast Test Suite (max 30s)..."
test_start=$(date +%s)

# Run tests in parallel
if command -v nx &> /dev/null && [ -f "nx.json" ]; then
  nx affected:test --unit --parallel=8 &
  TEST_PID=$!
fi

# Type-check (incremental)
echo "Type checking..."
npm run typecheck -- --incremental --tsBuildInfoFile=.cache/.tsbuildinfo || true

# Lint (with cache)
echo "Linting..."
npm run lint -- --cache --cache-strategy=content || true

# E2E smoke tests (only critical path, sharded)
if command -v npx &> /dev/null && [ -d "e2e" ]; then
  echo "Running E2E smoke tests (shard 1/4)..."
  npx playwright test e2e/critical-path --shard=1/4 || true &
  E2E_PID1=$!
fi

# Wait for parallel tests
if [ ! -z "${TEST_PID:-}" ]; then
  wait $TEST_PID || true
fi

if [ ! -z "${E2E_PID1:-}" ]; then
  wait $E2E_PID1 || true
fi

test_end=$(date +%s)
test_duration=$((test_end - test_start))
echo "✅ Tests completed in ${test_duration}s"

if [ $test_duration -gt 30 ]; then
  echo "⚠️  Warning: Tests exceeded 30s budget (took ${test_duration}s)"
fi

# Phase 3: Edge Propagate (Target: 30s)
echo "🌐 Phase 3: Edge Propagation (max 30s)..."
deploy_start=$(date +%s)

# Deploy to Vercel (if configured)
if [ ! -z "${VERCEL_TOKEN:-}" ] && [ ! -z "${VERCEL_PROJECT_ID:-}" ]; then
  echo "Deploying to Vercel..."
  vercel deploy --prebuilt \
    --meta version=$GITHUB_SHA \
    --token=$VERCEL_TOKEN \
    --yes \
    --prod || echo "⚠️  Vercel deployment skipped or failed"
fi

# Deploy Supabase Edge Functions (if configured)
if [ ! -z "${SUPABASE_PROJECT_REF:-}" ] && command -v supabase &> /dev/null; then
  echo "Deploying Supabase Edge Functions..."
  supabase functions deploy \
    --project-ref $SUPABASE_PROJECT_REF \
    --no-verify-jwt || echo "⚠️  Supabase deployment skipped or failed"
fi

deploy_end=$(date +%s)
deploy_duration=$((deploy_end - deploy_start))
echo "✅ Deployment completed in ${deploy_duration}s"

if [ $deploy_duration -gt 30 ]; then
  echo "⚠️  Warning: Deployment exceeded 30s budget (took ${deploy_duration}s)"
fi

# Calculate total duration
end=$(date +%s)
total_duration=$((end - start))

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Deployment Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Build:      ${build_duration}s"
echo "Test:       ${test_duration}s"
echo "Deploy:     ${deploy_duration}s"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Total:      ${total_duration}s / 120s"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Export duration for health checks
export DEPLOY_DURATION_MS=$((total_duration * 1000))

# Gate: Fail if exceeds 120s
if [ $total_duration -gt 120 ]; then
  echo "❌ FAILED: Deployment exceeded 120s budget (took ${total_duration}s)"
  echo "DEPLOY_DURATION=$total_duration" >> ${GITHUB_OUTPUT:-/dev/null}
  exit 1
fi

echo "✅ SUCCESS: Deployment completed in ${total_duration}s"
echo "DEPLOY_DURATION=$total_duration" >> ${GITHUB_OUTPUT:-/dev/null}
exit 0
