/**
 * Texas-Only Mode Configuration
 * 
 * Central feature flag system for Texas-only deployment.
 * Preserves all 317,000+ lines of code while hiding 80% of features.
 * Features can be re-enabled by simply changing false → true.
 */

export const TexasModeConfig = {
  // Geographic Scope
  enabledStates: ['TEXAS'] as const,
  enabledCounties: 254, // All Texas counties pre-loaded

  // Feature Toggles (Set to false to hide/disable)
  features: {
    // Core Features (Keep these TRUE)
    jobPosting: true,
    contractorProfiles: true,
    payments: true,
    messaging: true,
    scheduling: true,

    // Business Tools (Set to FALSE to hide)
    analyticsDashboard: false,
    documentManager: false,
    equipmentInventory: false,
    timeTracker: false,
    expenseTracker: false,
    taxHelper: false,
    complianceTracker: false,
    qualityAssurance: false,

    // Depth Pack Features (Set to FALSE)
    finishTodayOption: false,
    travelFeeCalculator: false,
    tieredQuotes: false,
    instantPayout: false,
    weatherProtection: false,
    smartScheduleClustering: false,
    scopeCreeperDocumenter: false,

    // Community/Growth (Set to FALSE)
    communityForum: false,
    referralProgram: false,
    loyaltyProgram: false,
    contractorNetwork: false,
    trainingAcademy: false,

    // AI/ML APIs (Set to FALSE except basics)
    jobScopeAPI: true, // Keep basic AI
    instantQuoteAPI: true, // Keep basic quoting
    contractorMatchAPI: false,
    demandHeatmapAPI: false,
    premiumAPIs: false, // Disables all 52 premium APIs

    // Mobile App (Set to FALSE if not needed yet)
    mobileApp: false,

    // Territory System (Simplified)
    territoryOperators: false, // Hide operator features
    multiTerritoryManagement: false,
  },

  // UI Simplification
  ui: {
    showNavigationDropdowns: false, // Hide complex dropdowns
    showAdvancedFilters: false,
    showExportOptions: false,
    showDemoUsers: false,
    maxContractorComparisons: 1, // Disable comparison cards
  }
} as const;

/**
 * Type for feature names
 */
export type FeatureName = keyof typeof TexasModeConfig.features;

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(featureName: FeatureName): boolean {
  return TexasModeConfig.features[featureName] === true;
}

/**
 * Get all enabled features
 */
export function getEnabledFeatures(): FeatureName[] {
  return Object.entries(TexasModeConfig.features)
    .filter(([, enabled]) => enabled === true)
    .map(([name]) => name as FeatureName);
}

/**
 * Get all disabled features
 */
export function getDisabledFeatures(): FeatureName[] {
  return Object.entries(TexasModeConfig.features)
    .filter(([, enabled]) => enabled === false)
    .map(([name]) => name as FeatureName);
}

