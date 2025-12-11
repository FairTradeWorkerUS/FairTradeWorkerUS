# Texas-Only Mode Configuration

## Overview

This directory contains the central configuration for Texas-only mode deployment. The system preserves all 317,000+ lines of code while hiding 80% of features behind feature flags.

## Files

- `texas-mode.ts` - Master configuration file with all feature flags

## Quick Start

### Check if a feature is enabled

```typescript
import { isFeatureEnabled } from '@/config/texas-mode';

if (isFeatureEnabled('analyticsDashboard')) {
  // Show analytics UI
}
```

### Enable a feature

Edit `texas-mode.ts`:

```typescript
features: {
  analyticsDashboard: true, // Change false → true
}
```

### Get all enabled/disabled features

```typescript
import { getEnabledFeatures, getDisabledFeatures } from '@/config/texas-mode';

const enabled = getEnabledFeatures(); // ['jobPosting', 'payments', ...]
const disabled = getDisabledFeatures(); // ['analyticsDashboard', ...]
```

## Using in Components

### With FeatureGuard

```tsx
import { FeatureGuard } from '@/components/FeatureGuard';

<FeatureGuard feature="analyticsDashboard" fallback={<div>Coming soon</div>}>
  <AnalyticsDashboard />
</FeatureGuard>
```

### With useFeature Hook

```tsx
import { useFeature } from '@/hooks/useFeature';

function MyComponent() {
  const { isEnabled } = useFeature('analyticsDashboard');
  
  if (!isEnabled) return null;
  
  return <AnalyticsDashboard />;
}
```

## Using in API Routes

```typescript
import { requireFeature } from '@/api/middleware/featureCheck';

export default function handler(req, res) {
  // Middleware will return 503 if feature is disabled
  requireFeature('analyticsDashboard')(req, res, () => {
    // Feature is enabled, proceed with logic
  });
}
```

## Current Status

- **Active Features**: ~15 core features
- **Disabled Features**: ~40 features (preserved in code)
- **Total LOC**: 317,000+ lines (100% preserved)
- **Active Complexity**: ~60,000 lines

## Expansion

See `docs/TEXAS_EXPANSION_ROADMAP.md` for detailed instructions on enabling features.

