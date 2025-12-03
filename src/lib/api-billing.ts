import { intelligenceDB } from './intelligence-db';
import type { APIKey } from '@/types/intelligence-api';

export interface APIUsageRecord {
  apiKeyId: string;
  endpoint: string;
  timestamp: Date;
  responseTime: number;
  statusCode: number;
  cost: number; // in cents
  metadata?: Record<string, any>;
}

export interface BillingPeriod {
  startDate: Date;
  endDate: Date;
  totalCalls: number;
  totalCost: number; // in cents
  breakdown: Array<{
    endpoint: string;
    calls: number;
    cost: number;
  }>;
}

// API Pricing per call (in cents)
const API_PRICING: Record<string, number> = {
  // Core APIs (at launch)
  'job-scope': 50, // $0.50 per call
  'instant-quote': 25, // $0.25 per call
  'contractor-match': 15, // $0.15 per call
  'demand-heatmap': 10, // $0.10 per call
  
  // Premium APIs (unlock June 1, 2026)
  'pricing-oracle': 30,
  'storm-alert': 40,
  'material-price': 20,
  'win-probability': 25,
  'damage-detection': 35,
  'roof-age-estimator': 30,
  'dynamic-pricing': 25,
  'contractor-performance': 20,
  'permit-prediction': 15,
  'labor-forecast': 20,
  'competitive-bid': 25,
  'renovation-roi': 30,
  'supplier-inventory': 20,
  'homeowner-behavior': 25,
  'contractor-recruitment': 30,
  'territory-valuation': 35,
  'capacity-optimization': 25,
  'failure-prediction': 30,
  'market-saturation': 25,
  'price-acceptance': 20,
  'change-order': 25,
  'dispute-prediction': 30,
  'lead-scoring': 20,
  'capital-intelligence': 40,
  'lumber-futures': 25,
  'crew-efficiency': 25,
  'warranty-claim': 30,
  'energy-savings': 30,
  'real-estate-flip': 40,
  'insurance-risk': 30,
  'subcontractor-gap': 25,
  'seasonal-demand': 20,
  'hidden-damage': 35,
  'optimal-start-date': 20,
  'customer-lifetime-value': 30,
  'compliance-check': 25,
  'profitability-forecast': 35,
  'macro-trend': 30,
  'benchmark': 25,
  'batch-scope': 100, // $1.00 per batch (up to 10 jobs)
  'voice-quote': 40,
  'ar-overlay': 35,
  'master-intelligence': 50, // $0.50 per comprehensive analysis
  
  // Nuclear APIs
  'hailstrike': 50,
  'catastrophe-alpha': 60,
  'ghostbid': 40,
  'contractor-dna': 45,
  'creep-oracle': 35,
  'arbitrage-heat': 50,
  'permit-velocity': 30,
  'silent-rollup': 60,
  'weather-weapon': 45,
  'doomsday': 70,
  
  // Batch 2 APIs
  'weather-impact': 35,
  'insurance-claim': 40,
  'lead-source': 25,
  'cashflow': 30,
  'crew-size': 20,
  'equipment': 25,
  'permit-requirement': 15,
  'quality-checklist': 20,
  'customer-communication': 20,
  'bid-timing': 25,
  'territory-expansion': 35,
  'subcontractor-need': 25,
  'warranty-pricing': 30,
  'marketing-message': 20,
  'job-bundle': 30,
  'travel-time': 15,
  'skills-gap': 25,
  'peak-season': 20,
  'customer-retention': 30,
  'emergency-pricing': 40,
  'scope-creep-risk': 35,
};

// Tier-based pricing multipliers
const TIER_MULTIPLIERS: Record<string, number> = {
  'free': 1.0, // Full price (no discount)
  'professional': 0.7, // 30% discount
  'enterprise': 0.5, // 50% discount
};

export class APIBillingService {
  /**
   * Calculate cost for an API call
   */
  static calculateCost(
    endpoint: string,
    tier: 'free' | 'professional' | 'enterprise',
    metadata?: Record<string, any>
  ): number {
    const basePrice = API_PRICING[endpoint] || 25; // Default $0.25
    const multiplier = TIER_MULTIPLIERS[tier] || 1.0;
    
    // Special handling for batch operations
    if (endpoint === 'batch-scope' && metadata?.jobCount) {
      const jobCount = metadata.jobCount as number;
      return Math.ceil((basePrice * multiplier) * (jobCount / 10)); // Scale with job count
    }
    
    return Math.ceil(basePrice * multiplier);
  }

  /**
   * Record API usage for billing
   */
  static async recordUsage(record: APIUsageRecord): Promise<void> {
    const cost = this.calculateCost(
      record.endpoint,
      'free', // Will be updated based on API key tier
      record.metadata
    );
    
    record.cost = cost;
    
    // Store in intelligence DB
    await intelligenceDB.recordAPIUsage(
      record.apiKeyId,
      record.endpoint,
      record.responseTime,
      record.statusCode,
      record.metadata
    );
    
    // Store billing record in KV
    const billingKey = `api-billing:${record.apiKeyId}:${record.timestamp.toISOString()}`;
    await intelligenceDB.saveBillingRecord(billingKey, record);
  }

  /**
   * Get billing period summary
   */
  static async getBillingPeriod(
    apiKeyId: string,
    startDate: Date,
    endDate: Date
  ): Promise<BillingPeriod> {
    const records = await intelligenceDB.getBillingRecords(apiKeyId, startDate, endDate);
    
    const breakdown: Record<string, { calls: number; cost: number }> = {};
    let totalCalls = 0;
    let totalCost = 0;
    
    for (const record of records) {
      if (!breakdown[record.endpoint]) {
        breakdown[record.endpoint] = { calls: 0, cost: 0 };
      }
      breakdown[record.endpoint].calls++;
      breakdown[record.endpoint].cost += record.cost;
      totalCalls++;
      totalCost += record.cost;
    }
    
    return {
      startDate,
      endDate,
      totalCalls,
      totalCost,
      breakdown: Object.entries(breakdown).map(([endpoint, data]) => ({
        endpoint,
        ...data,
      })),
    };
  }

  /**
   * Get current month billing summary
   */
  static async getCurrentMonthBilling(apiKeyId: string): Promise<BillingPeriod> {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    
    return this.getBillingPeriod(apiKeyId, startDate, endDate);
  }

  /**
   * Estimate cost for API usage
   */
  static estimateCost(
    endpoint: string,
    calls: number,
    tier: 'free' | 'professional' | 'enterprise'
  ): number {
    const costPerCall = this.calculateCost(endpoint, tier);
    return costPerCall * calls;
  }
}

