// Enterprise CRM Core - Subscription Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PAST_DUE';

export type SubscriptionPlan = 
  | 'STARTER' 
  | 'PROFESSIONAL' 
  | 'ENTERPRISE' 
  | 'CUSTOM';

export interface Subscription {
  id: UUID;
  accountId: UUID;
  plan: SubscriptionPlan;
  status: SubscriptionStatus;
  amountCents: Cents;
  billingCycle: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  cancelledAt?: Date;
  features: string[];
  limits: Record<string, number>;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
