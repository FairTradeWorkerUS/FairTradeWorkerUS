/**
 * Metrics Event Flow Tests
 * Tests the event sourcing reducer to ensure metrics update correctly
 */

import { describe, it, expect } from 'vitest';
import { metricsReducer, initialMetricsState, type BusinessEvent } from '../lib/metricsReducer';

describe('Metrics Event Flow', () => {
  it('should update revenue on payment', () => {
    const state = metricsReducer(initialMetricsState, {
      type: 'PAYMENT_PROCESSED',
      payload: { amount: 20, type: 'platform_fee' },
    });

    expect(state.revenue.total).toBe(20);
    expect(state.revenue.platformFees).toBe(20);
  });

  it('should complete job and update counts', () => {
    const state = metricsReducer(initialMetricsState, {
      type: 'JOB_COMPLETED',
      payload: { jobId: 'test', value: 5000, contractorId: 'ctr_1' },
    });

    expect(state.jobs.completed).toBe(1);
    expect(state.jobs.active).toBe(74269); // 74270 - 1
    expect(state.revenue.total).toBe(20); // Platform fee
    expect(state.revenue.platformFees).toBe(20);
    expect(state.jobs.totalValue).toBe(5000);
    expect(state.jobs.avgValue).toBe(5000);
  });

  it('should add contractor on signup', () => {
    const state = metricsReducer(initialMetricsState, {
      type: 'USER_SIGNED_UP',
      payload: { userId: 'usr_1', userType: 'contractor' },
    });

    expect(state.users.contractors).toBe(505); // 504 + 1
    expect(state.users.homeowners).toBe(257); // Unchanged
  });

  it('should add homeowner on signup', () => {
    const state = metricsReducer(initialMetricsState, {
      type: 'USER_SIGNED_UP',
      payload: { userId: 'usr_2', userType: 'homeowner' },
    });

    expect(state.users.homeowners).toBe(258); // 257 + 1
    expect(state.users.contractors).toBe(504); // Unchanged
  });

  it('should track territory claims', () => {
    const state1 = metricsReducer(initialMetricsState, {
      type: 'TERRITORY_CLAIMED',
      payload: { territoryId: 'ter_1', paid: false },
    });

    expect(state1.territories.free).toBe(1);
    expect(state1.territories.paid).toBe(0);

    const state2 = metricsReducer(state1, {
      type: 'TERRITORY_CLAIMED',
      payload: { territoryId: 'ter_2', paid: true },
    });

    expect(state2.territories.free).toBe(1);
    expect(state2.territories.paid).toBe(1);
  });

  it('should handle job posted and activated', () => {
    const state1 = metricsReducer(initialMetricsState, {
      type: 'JOB_POSTED',
      payload: { jobId: 'job_1', estimatedValue: 3000 },
    });

    expect(state1.jobs.pending).toBe(1);
    expect(state1.jobs.active).toBe(74270); // Unchanged

    const state2 = metricsReducer(state1, {
      type: 'JOB_ACTIVATED',
      payload: { jobId: 'job_1' },
    });

    expect(state2.jobs.pending).toBe(0);
    expect(state2.jobs.active).toBe(74271); // 74270 + 1
  });

  it('should calculate average job value correctly', () => {
    let state = initialMetricsState;

    // Complete 3 jobs with different values
    state = metricsReducer(state, {
      type: 'JOB_COMPLETED',
      payload: { jobId: 'job_1', value: 1000, contractorId: 'ctr_1' },
    });

    state = metricsReducer(state, {
      type: 'JOB_COMPLETED',
      payload: { jobId: 'job_2', value: 2000, contractorId: 'ctr_2' },
    });

    state = metricsReducer(state, {
      type: 'JOB_COMPLETED',
      payload: { jobId: 'job_3', value: 3000, contractorId: 'ctr_3' },
    });

    expect(state.jobs.completed).toBe(3);
    expect(state.jobs.totalValue).toBe(6000);
    expect(state.jobs.avgValue).toBe(2000); // 6000 / 3
  });

  it('should handle territory subscription payment', () => {
    const state = metricsReducer(initialMetricsState, {
      type: 'PAYMENT_PROCESSED',
      payload: { amount: 7.99, type: 'territory_subscription' },
    });

    expect(state.revenue.total).toBe(7.99);
    expect(state.revenue.territorySubscriptions).toBe(7.99);
    expect(state.revenue.platformFees).toBe(0);
  });

  it('should handle multiple events in sequence', () => {
    let state = initialMetricsState;

    // User signs up
    state = metricsReducer(state, {
      type: 'USER_SIGNED_UP',
      payload: { userId: 'usr_1', userType: 'contractor' },
    });

    // Job posted
    state = metricsReducer(state, {
      type: 'JOB_POSTED',
      payload: { jobId: 'job_1', estimatedValue: 5000 },
    });

    // Job activated
    state = metricsReducer(state, {
      type: 'JOB_ACTIVATED',
      payload: { jobId: 'job_1' },
    });

    // Job completed
    state = metricsReducer(state, {
      type: 'JOB_COMPLETED',
      payload: { jobId: 'job_1', value: 5000, contractorId: 'ctr_1' },
    });

    // Payment processed
    state = metricsReducer(state, {
      type: 'PAYMENT_PROCESSED',
      payload: { amount: 20, type: 'platform_fee' },
    });

    expect(state.users.contractors).toBe(505);
    expect(state.jobs.completed).toBe(1);
    expect(state.jobs.active).toBe(74270); // Back to initial after completion
    expect(state.revenue.total).toBe(40); // 20 from job + 20 from payment
    expect(state.revenue.platformFees).toBe(40);
  });
});

