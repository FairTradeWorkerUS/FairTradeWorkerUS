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

[...nuclearAPIs, ...batch2APIs].forEach(({ route, function: funcName }) => {
  const routeDir = path.join(apiDir, route);
  const routeFile = path.join(routeDir, 'route.ts');
  
  // Determine import path
  const importPath = route.startsWith('weather-impact') || route.startsWith('insurance-claim') || 
                     route.startsWith('lead-source') || route.startsWith('cashflow') ||
                     route.startsWith('crew-size') || route.startsWith('equipment') ||
                     route.startsWith('permit-requirement') || route.startsWith('quality-checklist') ||
                     route.startsWith('customer-communication') || route.startsWith('bid-timing') ||
                     route.startsWith('territory-expansion') || route.startsWith('subcontractor-need') ||
                     route.startsWith('warranty-pricing') || route.startsWith('marketing-message') ||
                     route.startsWith('job-bundle') || route.startsWith('travel-time') ||
                     route.startsWith('skills-gap') || route.startsWith('peak-season') ||
                     route.startsWith('customer-retention') || route.startsWith('emergency-pricing')
    ? '@/api/intelligence/batch-2'
    : '@/api/intelligence/nuclear-apis';
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(routeDir)) {
    fs.mkdirSync(routeDir, { recursive: true });
  }
  
  // Write route file
  fs.writeFileSync(routeFile, routeTemplate(route, funcName, importPath));
  console.log(`Created: ${routeFile}`);
});

console.log(`\nGenerated ${nuclearAPIs.length + batch2APIs.length} route handlers`);

