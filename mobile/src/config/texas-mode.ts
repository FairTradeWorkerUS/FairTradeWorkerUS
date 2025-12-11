/**
 * Mobile App Texas-Only Mode Configuration
 * 
 * Mirrors web config for mobile app feature flagging.
 * Features can be enabled/disabled independently for mobile.
 */

export const MobileTexasConfig = {
  enabledFeatures: {
    // Core Features (Keep these TRUE)
    jobPosting: true,
    messaging: true,
    payments: true,
    scheduling: true,
    contractorProfiles: true,

    // Set FALSE to hide mobile screens
    analytics: false,
    documents: false,
    network: false,
    equipmentInventory: false,
    timeTracker: false,
    expenseTracker: false,
    complianceTracker: false,
    qualityAssurance: false,

    // Community/Growth
    communityForum: false,
    referralProgram: false,
    loyaltyProgram: false,
    trainingAcademy: false,

    // Advanced Features
    advancedFilters: false,
    exportOptions: false,
    contractorComparison: false,
  },
} as const;

/**
 * Check if a mobile feature is enabled
 */
export function isMobileFeatureEnabled(featureName: keyof typeof MobileTexasConfig.enabledFeatures): boolean {
  return MobileTexasConfig.enabledFeatures[featureName] === true;
}

/**
 * Get all enabled mobile features
 */
export function getEnabledMobileFeatures(): Array<keyof typeof MobileTexasConfig.enabledFeatures> {
  return Object.entries(MobileTexasConfig.enabledFeatures)
    .filter(([, enabled]) => enabled === true)
    .map(([name]) => name as keyof typeof MobileTexasConfig.enabledFeatures);
}

