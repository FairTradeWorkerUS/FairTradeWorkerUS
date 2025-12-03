import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// API mappings: route name -> function name
const nuclearAPIs = [
  { route: 'hailstrike', function: 'hailstrikeAPI' },
  { route: 'catastrophe-alpha', function: 'catastropheAlphaAPI' },
  { route: 'ghostbid', function: 'ghostbidAPI' },
  { route: 'contractor-dna', function: 'contractorDNAAPI' },
  { route: 'creep-oracle', function: 'creepOracleAPI' },
  { route: 'arbitrage-heat', function: 'arbitrageHeatAPI' },
  { route: 'permit-velocity', function: 'permitVelocityAPI' },
  { route: 'silent-rollup', function: 'silentRollupAPI' },
  { route: 'weather-weapon', function: 'weatherWeaponAPI' },
  { route: 'doomsday', function: 'doomsdayAPI' },
];

const batch2APIs = [
  { route: 'weather-impact', function: 'weatherImpactAnalyzerAPI' },
  { route: 'insurance-claim', function: 'insuranceClaimHelperAPI' },
  { route: 'lead-source', function: 'leadSourceOptimizerAPI' },
  { route: 'cashflow', function: 'cashflowPredictorAPI' },
  { route: 'crew-size', function: 'crewSizeOptimizerAPI' },
  { route: 'equipment', function: 'equipmentRecommenderAPI' },
  { route: 'permit-requirement', function: 'permitRequirementCheckerAPI' },
  { route: 'quality-checklist', function: 'qualityChecklistGeneratorAPI' },
  { route: 'customer-communication', function: 'customerCommunicationToneAPI' },
  { route: 'bid-timing', function: 'bidTimingOptimizerAPI' },
  { route: 'territory-expansion', function: 'territoryExpansionAnalyzerAPI' },
  { route: 'subcontractor-need', function: 'subcontractorNeedPredictorAPI' },
  { route: 'warranty-pricing', function: 'warrantyPricingCalculatorAPI' },
  { route: 'marketing-message', function: 'marketingMessageGeneratorAPI' },
  { route: 'job-bundle', function: 'jobBundleOptimizerAPI' },
  { route: 'travel-time', function: 'travelTimeOptimizerAPI' },
  { route: 'skills-gap', function: 'skillsGapIdentifierAPI' },
  { route: 'peak-season', function: 'peakSeasonPredictorAPI' },
  { route: 'customer-retention', function: 'customerRetentionScoreAPI' },
  { route: 'emergency-pricing', function: 'emergencyPricingCalculatorAPI' },
];

const newAPIs = [
  { route: 'pricing-oracle', function: 'pricingOracleAPI', importPath: '@/api/intelligence/pricing-oracle' },
  { route: 'storm-alert', function: 'stormAlertAPI', importPath: '@/api/intelligence/storm-alert' },
  { route: 'material-price', function: 'materialPriceAPI', importPath: '@/api/intelligence/material-price' },
  { route: 'win-probability', function: 'winProbabilityAPI', importPath: '@/api/intelligence/win-probability' },
  { route: 'damage-detection', function: 'damageDetectionAPI', importPath: '@/api/intelligence/damage-detection' },
  { route: 'roof-age-estimator', function: 'roofAgeEstimatorAPI', importPath: '@/api/intelligence/roof-age-estimator' },
  { route: 'dynamic-pricing', function: 'dynamicPricingAPI', importPath: '@/api/intelligence/dynamic-pricing' },
  { route: 'contractor-performance', function: 'contractorPerformanceAPI', importPath: '@/api/intelligence/contractor-performance' },
  { route: 'permit-prediction', function: 'permitPredictionAPI', importPath: '@/api/intelligence/permit-prediction' },
  { route: 'labor-forecast', function: 'laborForecastAPI', importPath: '@/api/intelligence/labor-forecast' },
  { route: 'competitive-bid', function: 'competitiveBidAPI', importPath: '@/api/intelligence/competitive-bid' },
  { route: 'renovation-roi', function: 'renovationROIAPI', importPath: '@/api/intelligence/renovation-roi' },
  { route: 'supplier-inventory', function: 'supplierInventoryAPI', importPath: '@/api/intelligence/supplier-inventory' },
  { route: 'homeowner-behavior', function: 'homeownerBehaviorAPI', importPath: '@/api/intelligence/homeowner-behavior' },
  { route: 'contractor-recruitment', function: 'contractorRecruitmentAPI', importPath: '@/api/intelligence/contractor-recruitment' },
  { route: 'territory-valuation', function: 'territoryValuationAPI', importPath: '@/api/intelligence/territory-valuation' },
  { route: 'capacity-optimization', function: 'capacityOptimizationAPI', importPath: '@/api/intelligence/capacity-optimization' },
  { route: 'failure-prediction', function: 'failurePredictionAPI', importPath: '@/api/intelligence/failure-prediction' },
  { route: 'market-saturation', function: 'marketSaturationAPI', importPath: '@/api/intelligence/market-saturation' },
  { route: 'price-acceptance', function: 'priceAcceptanceAPI', importPath: '@/api/intelligence/price-acceptance' },
  { route: 'change-order', function: 'changeOrderAPI', importPath: '@/api/intelligence/change-order' },
  { route: 'dispute-prediction', function: 'disputePredictionAPI', importPath: '@/api/intelligence/dispute-prediction' },
  { route: 'lead-scoring', function: 'leadScoringAPI', importPath: '@/api/intelligence/lead-scoring' },
  { route: 'lumber-futures', function: 'lumberFuturesAPI', importPath: '@/api/intelligence/lumber-futures' },
  { route: 'crew-efficiency', function: 'crewEfficiencyAPI', importPath: '@/api/intelligence/crew-efficiency' },
  { route: 'warranty-claim', function: 'warrantyClaimAPI', importPath: '@/api/intelligence/warranty-claim' },
  { route: 'energy-savings', function: 'energySavingsAPI', importPath: '@/api/intelligence/energy-savings' },
  { route: 'real-estate-flip', function: 'realEstateFlipAPI', importPath: '@/api/intelligence/real-estate-flip' },
  { route: 'insurance-risk', function: 'insuranceRiskAPI', importPath: '@/api/intelligence/insurance-risk' },
  { route: 'subcontractor-gap', function: 'subcontractorGapAPI', importPath: '@/api/intelligence/subcontractor-gap' },
  { route: 'seasonal-demand', function: 'seasonalDemandAPI', importPath: '@/api/intelligence/seasonal-demand' },
  { route: 'hidden-damage', function: 'hiddenDamageAPI', importPath: '@/api/intelligence/hidden-damage' },
  { route: 'optimal-start-date', function: 'optimalStartDateAPI', importPath: '@/api/intelligence/optimal-start-date' },
  { route: 'customer-lifetime-value', function: 'customerLifetimeValueAPI', importPath: '@/api/intelligence/customer-lifetime-value' },
  { route: 'compliance-check', function: 'complianceCheckAPI', importPath: '@/api/intelligence/compliance-check' },
  { route: 'profitability-forecast', function: 'profitabilityForecastAPI', importPath: '@/api/intelligence/profitability-forecast' },
  { route: 'macro-trend', function: 'macroTrendAPI', importPath: '@/api/intelligence/macro-trend' },
  { route: 'benchmark', function: 'benchmarkAPI', importPath: '@/api/intelligence/benchmark' },
  { route: 'capital-intelligence', function: 'capitalIntelligenceAPI', importPath: '@/api/intelligence/capital-intelligence' },
  { route: 'batch-scope', function: 'batchScopeAPI', importPath: '@/api/intelligence/batch-scope' },
  { route: 'voice-quote', function: 'voiceQuoteAPI', importPath: '@/api/intelligence/voice-quote' },
  { route: 'ar-overlay', function: 'arOverlayAPI', importPath: '@/api/intelligence/ar-overlay' },
  { route: 'master-intelligence', function: 'masterIntelligenceAPI', importPath: '@/api/intelligence/master-intelligence' },
];

const routeTemplate = (routeName, functionName, importPath) => `// Intelligence API: ${routeName}
// POST /api/intelligence/${routeName}

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { ${functionName} } from '${importPath}';
import { intelligenceRateLimiter } from '@/api/lib/rate-limiter';

async function validateAPIKey(apiKey: string): Promise<{ valid: boolean; apiKeyId?: string }> {
  if (!apiKey || apiKey.length < 10) return { valid: false };
  return { valid: true, apiKeyId: apiKey.substring(0, 20) };
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const apiKey = request.headers.get('x-api-key');
    let apiKeyId: string | undefined;
    
    if (apiKey) {
      const keyValidation = await validateAPIKey(apiKey);
      if (!keyValidation.valid) {
        return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
      }
      apiKeyId = keyValidation.apiKeyId;
    } else if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    } else {
      apiKeyId = user.id;
    }

    const rateLimit = await intelligenceRateLimiter.limit(apiKeyId || user!.id || 'anonymous');
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded', retryAfter: Math.ceil((rateLimit.reset - Date.now()) / 1000) },
        { status: 429 }
      );
    }

    const body = await request.json();
    const response = await ${functionName}(body, apiKeyId || user!.id);

    return NextResponse.json(response, {
      status: response.success ? 200 : 400,
      headers: {
        'X-RateLimit-Limit': '1000',
        'X-RateLimit-Remaining': String(rateLimit.remaining),
        'X-RateLimit-Reset': new Date(rateLimit.reset).toISOString(),
      },
    });
  } catch (error) {
    console.error('${routeName} API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
`;

// Create route handlers
const apiDir = path.join(__dirname, '..', 'api', 'intelligence');

const allAPIs = [
  ...nuclearAPIs.map(api => ({ ...api, importPath: '@/api/intelligence/nuclear-apis' })),
  ...batch2APIs.map(api => ({ ...api, importPath: '@/api/intelligence/batch-2' })),
  ...newAPIs
];

allAPIs.forEach(({ route, function: funcName, importPath }) => {
  const routeDir = path.join(apiDir, route);
  const routeFile = path.join(routeDir, 'route.ts');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(routeDir)) {
    fs.mkdirSync(routeDir, { recursive: true });
  }
  
  // Write route file
  fs.writeFileSync(routeFile, routeTemplate(route, funcName, importPath));
  console.log(`Created: ${routeFile}`);
});

console.log(`\nGenerated ${allAPIs.length} route handlers`);

