// TERRITORY PRICING: FIPS-based highly competitive pricing
// SCALE: Rate limiting integrated for abuse protection
import { getFirst300Count, isFirst300Complete, recordFirst300Claim, type First300Claim } from './first300';
import { hashEntityIdentifier, type EntityType } from './territory-validation';
import { checkClientRateLimit } from './rate-limiter';
import { kvWrapper } from './spark-kv-wrapper';
import { territoryZips, type TerritoryZip } from './territory-data';

export interface TerritoryPricing {
  isFirst300: boolean;
  initialFee: number;
  monthlyFee: number;
  priorityStatus: 'first_priority' | 'second_priority';
  description: string;
}

/**
 * Calculate FIPS-based pricing for a territory
 * Highly competitive pricing based on FIPS score (population, income, etc.)
 */
function calculateFIPSPricing(zip: string, territoryData?: TerritoryZip): { initialFee: number; monthlyFee: number } {
  // If territory data not found, use default competitive pricing
  if (!territoryData) {
    return { initialFee: 149, monthlyFee: 14.99 }; // Highly competitive default
  }

  // Calculate FIPS score based on population and median income
  const populationScore = Math.min(territoryData.population / 10000, 10); // Max 10 points
  const incomeScore = Math.min(territoryData.medianIncome / 10000, 10); // Max 10 points
  const fipsScore = populationScore + incomeScore; // 0-20 scale

  // Highly competitive pricing tiers based on FIPS score
  // Lower scores = lower prices (more competitive)
  if (fipsScore < 5) {
    // Low population/income areas - most competitive
    return { initialFee: 79, monthlyFee: 7.99 };
  } else if (fipsScore < 10) {
    // Medium areas
    return { initialFee: 149, monthlyFee: 14.99 };
  } else if (fipsScore < 15) {
    // Higher value areas
    return { initialFee: 229, monthlyFee: 22.99 };
  } else {
    // Premium areas - still competitive
    return { initialFee: 299, monthlyFee: 29.99 };
  }
}

/**
 * Get pricing for territory claim
 */
export async function getTerritoryPricing(
  entityType: EntityType,
  email: string,
  userId: string,
  taxId?: string,
  zip?: string
): Promise<TerritoryPricing> {
  const isComplete = await isFirst300Complete();
  const count = await getFirst300Count();
  
  // Check if this entity is already in First 300
  let isFirst300 = false;
  if (!isComplete && count > 0) {
    // Check if entity already has a First 300 claim
    try {
      const entityHash = await hashEntityIdentifier(entityType, email, userId, taxId);
      const claims = await kvWrapper.get<First300Claim[]>('first300-claimed-zips');
      isFirst300 = claims?.some(c => c.entityHash === entityHash && c.priorityStatus === 'first_priority') || false;
    } catch (error) {
      console.error('Failed to check First 300 status:', error);
    }
  }

  if (isFirst300 || (!isComplete && count > 0)) {
    return {
      isFirst300: true,
      initialFee: 0,
      monthlyFee: 0,
      priorityStatus: 'first_priority',
      description: 'First Priority — Forever Free'
    };
  }

  // Calculate FIPS-based pricing
  const territoryData = zip ? territoryZips.find(t => t.zip === zip) : undefined;
  const pricing = calculateFIPSPricing(zip || '', territoryData);

  return {
    isFirst300: false,
    initialFee: pricing.initialFee,
    monthlyFee: pricing.monthlyFee,
    priorityStatus: 'second_priority', // Will be upgraded to first_priority after payment
    description: `$${pricing.initialFee} one-time + $${pricing.monthlyFee}/month to maintain First Priority`
  };
}

/**
 * Process territory claim with pricing
 */
export async function processTerritoryClaim(
  zip: string,
  entityType: EntityType,
  email: string,
  userId: string,
  taxId?: string
): Promise<{ success: boolean; priorityStatus: 'first_priority' | 'second_priority'; requiresPayment: boolean; error?: string }> {
  // SCALE: Rate limit - 5 claims per hour per user (checked server-side in API route)
  // Client-side check for immediate feedback
  const rateLimit = await checkClientRateLimit('territory-claim', userId);
  if (!rateLimit.allowed) {
    const retryAfter = rateLimit.retryAfter || 3600;
    return {
      success: false,
      priorityStatus: 'second_priority',
      requiresPayment: true,
      error: `Rate limit exceeded. Please try again in ${Math.ceil(retryAfter / 60)} minutes.`,
    };
  }

  const pricing = await getTerritoryPricing(entityType, email, userId, taxId, zip);
  const isComplete = await isFirst300Complete();
  const count = await getFirst300Count();

  // If in First 300, record claim
  if (pricing.isFirst300 && count > 0 && !isComplete) {
    try {
      const entityHash = await hashEntityIdentifier(entityType, email, userId, taxId);
      const claim: First300Claim = {
        zip,
        userId,
        entityHash,
        claimedAt: new Date(),
        priorityStatus: 'first_priority'
      };
      await recordFirst300Claim(claim);
      return { success: true, priorityStatus: 'first_priority', requiresPayment: false };
    } catch (error) {
      console.error('Failed to record First 300 claim:', error);
      return { success: false, priorityStatus: 'second_priority', requiresPayment: true };
    }
  }

  // After First 300, requires payment
  return { success: true, priorityStatus: 'second_priority', requiresPayment: true };
}

