// Enterprise CRM Core - Referral Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type ReferralStatus = 'PENDING' | 'QUALIFIED' | 'COMPLETED' | 'PAID';

export interface Referral {
  id: UUID;
  referrerId: UUID; // User who made the referral
  refereeId?: UUID; // User who was referred
  referralCode: string;
  status: ReferralStatus;
  bonusAmountCents: Cents;
  sagaId?: UUID; // For idempotency (CRM-Forged C07)
  creditedAt?: Date;
  paidAt?: Date;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
