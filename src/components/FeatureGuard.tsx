import React from 'react';
import { useFeature, type FeatureName } from '@/hooks/useFeature';
import { TexasModeConfig } from '@/config/texas-mode';

interface FeatureGuardProps {
  feature: FeatureName;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showFallback?: boolean;
}

/**
 * FeatureGuard Component
 * 
 * Conditionally renders children based on feature flag.
 * If feature is disabled, shows fallback (or nothing).
 * 
 * @example
 * <FeatureGuard feature="analyticsDashboard" fallback={<div>Coming soon</div>}>
 *   <AnalyticsDashboard />
 * </FeatureGuard>
 */
export const FeatureGuard: React.FC<FeatureGuardProps> = ({
  feature,
  children,
  fallback = null,
  showFallback = false,
}) => {
  const { isEnabled } = useFeature(feature);

  if (isEnabled) {
    return <>{children}</>;
  }

  if (showFallback && fallback) {
    return <>{fallback}</>;
  }

  return null;
};

/**
 * Simple fallback component for disabled features
 */
export const TexasSimpleView: React.FC<{ featureName: string }> = ({ featureName }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
      <div className="max-w-md">
        <h2 className="text-2xl font-bold mb-4">Feature Coming Soon</h2>
        <p className="text-muted-foreground mb-4">
          The {featureName} feature is not yet available in Texas-only mode.
        </p>
        <p className="text-sm text-muted-foreground">
          This feature is preserved in our codebase and will be enabled as we expand.
        </p>
      </div>
    </div>
  );
};

