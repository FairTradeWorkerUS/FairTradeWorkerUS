// TERRITORY PRICING: Stripe subscription logic for FIPS-based monthly fees (starting at $6.99/mo) First Priority
// This handles the subscription creation and management for First Priority status

import { kvWrapper } from './spark-kv-wrapper';

export interface FirstPrioritySubscription {
  subscriptionId: string;
  customerId: string;
  status: 'active' | 'canceled' | 'past_due' | 'unpaid';
  currentPeriodEnd: Date;
  territoryZip: string;
  userId: string;
  clientSecret?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Create Stripe subscription for First Priority status
 */
export async function createFirstPrioritySubscription(
  userId: string,
  territoryZip: string,
  paymentMethodId: string
): Promise<FirstPrioritySubscription> {
  try {
    const response = await fetch(`${API_BASE_URL}/payments/create-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
      },
      body: JSON.stringify({
        paymentMethodId,
        territoryZip,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create subscription');
    }

    const data = await response.json();
    
    const subscription: FirstPrioritySubscription = {
      subscriptionId: data.subscriptionId,
      customerId: data.customerId,
      status: data.status,
      currentPeriodEnd: new Date(data.currentPeriodEnd),
      territoryZip,
      userId,
      clientSecret: data.clientSecret,
    };

    // Store subscription in KV for local access
    await kvWrapper.set(`first-priority-sub:${userId}:${territoryZip}`, subscription);
  
    return subscription;
  } catch (error: any) {
    console.error('Failed to create subscription:', error);
    throw error;
  }
}

/**
 * Check if subscription is active
 */
export async function isFirstPriorityActive(
  userId: string,
  territoryZip: string
): Promise<boolean> {
  try {
    const subscription = await kvWrapper.get<FirstPrioritySubscription>(
      `first-priority-sub:${userId}:${territoryZip}`
    );
    
    if (!subscription) return false;
    
    // Check if subscription is active and not expired
    if (subscription.status === 'active' && subscription.currentPeriodEnd > new Date()) {
      return true;
    }
    
    // If expired or canceled, downgrade to Second Priority
    if (subscription.status !== 'active' || subscription.currentPeriodEnd <= new Date()) {
      await downgradeToSecondPriority(userId, territoryZip);
      return false;
    }
    
    return false;
  } catch (error) {
    console.error('Failed to check First Priority status:', error);
    return false;
  }
}

/**
 * Downgrade to Second Priority when subscription lapses
 */
export async function downgradeToSecondPriority(
  userId: string,
  territoryZip: string
): Promise<void> {
  try {
    // Update territory priority status in KV
    const claims = await kvWrapper.get<any[]>('first300-claimed-zips');
    if (claims) {
      const updated = claims.map(claim => {
        if (claim.zip === territoryZip && claim.userId === userId) {
          return { ...claim, priorityStatus: 'second_priority' };
        }
        return claim;
      });
      await kvWrapper.set('first300-claimed-zips', updated);
    }
    
    console.log(`Downgraded ${territoryZip} to Second Priority for user ${userId}`);
  } catch (error) {
    console.error('Failed to downgrade to Second Priority:', error);
  }
}

/**
 * Cancel subscription (user-initiated)
 */
export async function cancelFirstPrioritySubscription(
  userId: string,
  territoryZip: string
): Promise<void> {
  try {
    const subscription = await kvWrapper.get<FirstPrioritySubscription>(
      `first-priority-sub:${userId}:${territoryZip}`
    );
    
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Cancel via Stripe API
    const response = await fetch(`${API_BASE_URL}/payments/cancel-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
      },
      body: JSON.stringify({
        subscriptionId: subscription.subscriptionId,
        territoryZip,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to cancel subscription');
    }

    // Update local cache
    subscription.status = 'canceled';
    await kvWrapper.set(`first-priority-sub:${userId}:${territoryZip}`, subscription);
    
    // Downgrade to Second Priority
    await downgradeToSecondPriority(userId, territoryZip);
  } catch (error) {
    console.error('Failed to cancel subscription:', error);
    throw error;
  }
}

