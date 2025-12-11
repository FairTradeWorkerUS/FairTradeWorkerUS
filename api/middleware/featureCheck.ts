/**
 * Feature Check Middleware
 * 
 * Middleware to check if a feature is enabled before allowing API access.
 * Returns 503 if feature is disabled.
 */

import { TexasModeConfig, isFeatureEnabled, type FeatureName } from '../../src/config/texas-mode';

/**
 * Require a feature to be enabled
 * Returns middleware function that checks feature flag
 */
export const requireFeature = (featureName: FeatureName) => {
  return (req: any, res: any, next: any) => {
    const isEnabled = isFeatureEnabled(featureName);

    if (!isEnabled) {
      return res.status(503).json({
        error: 'Feature temporarily disabled',
        feature: featureName,
        message: 'This feature is not available in Texas-only mode',
        mode: 'texas-only',
      });
    }

    next();
  };
};

/**
 * Check if feature is enabled (non-blocking)
 * Useful for conditional logic in handlers
 */
export const checkFeature = (featureName: FeatureName): boolean => {
  return isFeatureEnabled(featureName);
};

/**
 * Get feature status for API responses
 */
export const getFeatureStatus = (featureName: FeatureName) => {
  return {
    enabled: isFeatureEnabled(featureName),
    feature: featureName,
    mode: 'texas-only',
  };
};

