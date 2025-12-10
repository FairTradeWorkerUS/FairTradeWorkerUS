/**
 * Growth Engine
 * Calculates realistic growth multipliers based on current metrics state
 */

import type { MetricsState } from './metricsReducer';

export interface GrowthMetrics {
  contractorGrowth: number;
  homeownerGrowth: number;
  jobVelocity: number;
  networkEffect: number;
  viralCoefficient: number;
}

export function calculateRealisticGrowth(state: MetricsState): GrowthMetrics {
  // Network effects: each contractor attracts 2-4 homeowners
  const homeownerMultiplier = 2 + Math.min(4, state.users.contractors / 100);

  // Job velocity: increases with user density
  const jobVelocity = Math.min(
    5,
    state.users.contractors * 0.01 + state.users.homeowners * 0.002
  );

  // Contractor growth: viral coefficient based on network size
  const baseGrowthRate = 0.05; // 5% monthly growth
  const networkEffect = 1 + Math.min(0.5, state.users.contractors / 1000); // Up to 50% boost
  const contractorGrowth = state.users.contractors * baseGrowthRate * networkEffect;

  // Homeowner growth: should match contractor growth with multiplier
  const homeownerGrowth = Math.max(
    0,
    state.users.contractors * homeownerMultiplier - state.users.homeowners
  );

  // Viral coefficient: how many new users each user brings
  const viralCoefficient = Math.min(
    1.5,
    0.1 + (state.users.contractors + state.users.homeowners) / 10000
  );

  return {
    contractorGrowth: Math.floor(contractorGrowth),
    homeownerGrowth: Math.floor(homeownerGrowth),
    jobVelocity: Math.floor(jobVelocity),
    networkEffect,
    viralCoefficient,
  };
}

/**
 * Calculate expected revenue based on current state and growth
 */
export function projectRevenue(state: MetricsState, days: number = 30): number {
  const growth = calculateRealisticGrowth(state);
  const avgJobsPerDay = growth.jobVelocity;
  const platformFeePerJob = 20;
  const territorySubscriptionRevenue = state.territories.paid * 7.99;

  const projectedJobRevenue = avgJobsPerDay * days * platformFeePerJob;
  const projectedTerritoryRevenue = territorySubscriptionRevenue * (days / 30);

  return state.revenue.total + projectedJobRevenue + projectedTerritoryRevenue;
}

