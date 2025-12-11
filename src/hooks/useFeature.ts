import { TexasModeConfig, isFeatureEnabled, type FeatureName } from '@/config/texas-mode';

// Re-export FeatureName for use in other files
export type { FeatureName } from '@/config/texas-mode';

/**
 * Hook to check if a feature is enabled
 * 
 * @example
 * const { isEnabled, isDisabled } = useFeature('analyticsDashboard');
 * if (isEnabled) {
 *   // Show analytics UI
 * }
 */
export const useFeature = (featureName: FeatureName) => {
  const enabled = isFeatureEnabled(featureName);
  
  return {
    isEnabled: enabled,
    isDisabled: !enabled,
  };
};

/**
 * Hook for Texas mode configuration
 * 
 * @example
 * const { isTexasOnly, enabledCounties, isFeatureEnabled } = useTexasMode();
 */
export const useTexasMode = () => {
  return {
    isTexasOnly: true,
    enabledCounties: TexasModeConfig.enabledCounties,
    enabledStates: TexasModeConfig.enabledStates,
    isFeatureEnabled: (featureName: FeatureName) => 
      isFeatureEnabled(featureName),
    ui: TexasModeConfig.ui,
  };
};

