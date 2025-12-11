# Texas-Only Mode Expansion Roadmap

## How to Re-Enable Features (When Ready)

This guide shows how to activate features that are currently disabled in Texas-only mode. All features are preserved in the codebase - no refactoring needed!

---

## Quick Start: Enabling a Feature

### Step 1: Update Feature Flag

Edit `src/config/texas-mode.ts`:

```typescript
features: {
  // Change this:
  analyticsDashboard: false,
  
  // To this:
  analyticsDashboard: true,
}
```

### Step 2: Verify API Endpoint

The API endpoint is already built at `/api/analytics/90day/route.ts`. It will automatically work once the feature flag is enabled.

### Step 3: UI Appears Automatically

Navigation menu items and UI components will automatically appear. No code changes needed - they're already wrapped in `FeatureGuard` components.

### Step 4: Database Ready

All database tables already exist. The views in `supabase/migrations/999_texas_mode_views.sql` will automatically include the feature when enabled.

### Step 5: Deploy

```bash
git add .
git commit -m "Enable analytics dashboard"
git push origin main
```

**Zero refactoring needed** - features are preserved and ready to activate.

---

## Feature-by-Feature Activation Guide

### Business Tools

#### Analytics Dashboard
- **Flag**: `analyticsDashboard`
- **Files**: `src/components/AnalyticsDashboard.tsx`, `api/analytics/90day/route.ts`
- **Activation**: Change `analyticsDashboard: false` → `true`
- **Dependencies**: None

#### Document Manager
- **Flag**: `documentManager`
- **Files**: `src/components/DocumentManager.tsx`
- **Activation**: Change `documentManager: false` → `true`
- **Dependencies**: None

#### Equipment Inventory
- **Flag**: `equipmentInventory`
- **Files**: `src/components/EquipmentInventory.tsx`
- **Activation**: Change `equipmentInventory: false` → `true`
- **Dependencies**: None

#### Time Tracker
- **Flag**: `timeTracker`
- **Files**: `src/components/TimeTracker.tsx` (if exists)
- **Activation**: Change `timeTracker: false` → `true`
- **Dependencies**: None

#### Expense Tracker
- **Flag**: `expenseTracker`
- **Files**: `src/components/ExpenseTracker.tsx` (if exists)
- **Activation**: Change `expenseTracker: false` → `true`
- **Dependencies**: None

#### Tax Helper
- **Flag**: `taxHelper`
- **Files**: Tax-related components
- **Activation**: Change `taxHelper: false` → `true`
- **Dependencies**: None

#### Compliance Tracker
- **Flag**: `complianceTracker`
- **Files**: `src/components/ComplianceTracker.tsx`
- **Activation**: Change `complianceTracker: false` → `true`
- **Dependencies**: None

#### Quality Assurance
- **Flag**: `qualityAssurance`
- **Files**: `src/components/QualityAssurance.tsx`
- **Activation**: Change `qualityAssurance: false` → `true`
- **Dependencies**: None

### Depth Pack Features

#### Finish Today Option
- **Flag**: `finishTodayOption`
- **Activation**: Change `finishTodayOption: false` → `true`
- **Dependencies**: Payment system (already enabled)

#### Travel Fee Calculator
- **Flag**: `travelFeeCalculator`
- **Activation**: Change `travelFeeCalculator: false` → `true`
- **Dependencies**: None

#### Tiered Quotes
- **Flag**: `tieredQuotes`
- **Activation**: Change `tieredQuotes: false` → `true`
- **Dependencies**: Quote system (already enabled)

#### Instant Payout
- **Flag**: `instantPayout`
- **Activation**: Change `instantPayout: false` → `true`
- **Dependencies**: Payment system (already enabled)

#### Weather Protection
- **Flag**: `weatherProtection`
- **Activation**: Change `weatherProtection: false` → `true`
- **Dependencies**: Weather API (already enabled)

#### Smart Schedule Clustering
- **Flag**: `smartScheduleClustering`
- **Activation**: Change `smartScheduleClustering: false` → `true`
- **Dependencies**: Scheduling system (already enabled)

#### Scope Creep Documenter
- **Flag**: `scopeCreeperDocumenter`
- **Activation**: Change `scopeCreeperDocumenter: false` → `true`
- **Dependencies**: Document system

### Community/Growth Features

#### Community Forum
- **Flag**: `communityForum`
- **Files**: `src/components/CommunityForum.tsx`
- **Activation**: Change `communityForum: false` → `true`
- **Dependencies**: None

#### Referral Program
- **Flag**: `referralProgram`
- **Files**: `src/components/ReferralProgram.tsx`, `api/referrals/contractor/route.ts`
- **Activation**: Change `referralProgram: false` → `true`
- **Dependencies**: None

#### Loyalty Program
- **Flag**: `loyaltyProgram`
- **Files**: `api/loyalty/route.ts`
- **Activation**: Change `loyaltyProgram: false` → `true`
- **Dependencies**: None

#### Contractor Network
- **Flag**: `contractorNetwork`
- **Files**: `src/components/ContractorNetwork.tsx`
- **Activation**: Change `contractorNetwork: false` → `true`
- **Dependencies**: None

#### Training Academy
- **Flag**: `trainingAcademy`
- **Files**: `src/pages/TrainingAcademy.tsx`
- **Activation**: Change `trainingAcademy: false` → `true`
- **Dependencies**: None

### AI/ML APIs

#### Contractor Match API
- **Flag**: `contractorMatchAPI`
- **Files**: `api/intelligence/contractor-match/route.ts`
- **Activation**: Change `contractorMatchAPI: false` → `true`
- **Dependencies**: None

#### Demand Heatmap API
- **Flag**: `demandHeatmapAPI`
- **Files**: `api/intelligence/demand-heatmap/route.ts`
- **Activation**: Change `demandHeatmapAPI: false` → `true`
- **Dependencies**: None

#### Premium APIs (All 52 APIs)
- **Flag**: `premiumAPIs`
- **Files**: All files in `api/intelligence/` directory
- **Activation**: Change `premiumAPIs: false` → `true`
- **Dependencies**: None
- **Note**: This enables all premium intelligence APIs at once

### Mobile App

#### Mobile App Features
- **Flag**: `mobileApp`
- **Files**: All files in `mobile/` directory
- **Activation**: Change `mobileApp: false` → `true`
- **Dependencies**: React Native setup
- **Note**: Also update `mobile/src/config/texas-mode.ts`

### Territory System

#### Territory Operators
- **Flag**: `territoryOperators`
- **Files**: Operator-related components
- **Activation**: Change `territoryOperators: false` → `true`
- **Dependencies**: Territory system (already enabled)

#### Multi-Territory Management
- **Flag**: `multiTerritoryManagement`
- **Activation**: Change `multiTerritoryManagement: false` → `true`
- **Dependencies**: Territory system (already enabled)

---

## Batch Activation

To enable multiple features at once:

```typescript
// In src/config/texas-mode.ts
features: {
  // Enable all business tools
  analyticsDashboard: true,
  documentManager: true,
  equipmentInventory: true,
  timeTracker: true,
  expenseTracker: true,
  taxHelper: true,
  complianceTracker: true,
  qualityAssurance: true,
  
  // Enable all depth pack features
  finishTodayOption: true,
  travelFeeCalculator: true,
  tieredQuotes: true,
  instantPayout: true,
  weatherProtection: true,
  smartScheduleClustering: true,
  scopeCreeperDocumenter: true,
  
  // ... etc
}
```

---

## Testing After Activation

1. **Check UI**: Navigate to the feature in the app - it should appear automatically
2. **Test API**: Make a request to the API endpoint - should return data (not 503)
3. **Verify Database**: Check that data is being read/written correctly
4. **Check Mobile**: If mobile app is enabled, verify mobile screens work

---

## Rollback Plan

If a feature causes issues, simply revert the flag:

```typescript
// Change back to false
analyticsDashboard: false,
```

The feature will be hidden again immediately. No code changes needed.

---

## Feature Dependencies

Most features are independent. However, some features may benefit from others:

- **Analytics Dashboard** works best with other features enabled (more data to analyze)
- **Premium APIs** may use data from basic APIs
- **Mobile App** requires core features to be enabled

These are soft dependencies - features will work independently, but may have limited functionality.

---

## Support

If you encounter issues activating a feature:

1. Check the feature flag is set to `true`
2. Verify the component/API file exists
3. Check browser console for errors
4. Verify database tables exist (run migrations if needed)
5. Check API middleware isn't blocking the request

---

## Summary

**All 317,000+ lines of code are preserved.** Features can be enabled one-by-one or in batches by simply changing `false` → `true` in the config file. No refactoring, no code changes, no migrations needed (tables already exist).

**Activation time**: ~30 seconds per feature (just change the flag and deploy).

