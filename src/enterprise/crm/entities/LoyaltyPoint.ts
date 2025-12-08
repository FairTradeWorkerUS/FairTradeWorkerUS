// Enterprise CRM Core - Loyalty Point Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type LoyaltyTransactionType = 'EARNED' | 'REDEEMED' | 'EXPIRED' | 'ADJUSTED';

export interface LoyaltyPoint {
  id: UUID;
  accountId: UUID;
  transactionType: LoyaltyTransactionType;
  points: number;
  reason: string;
  expiresAt?: Date;
  expired: boolean;
  emailSent: boolean; // For expiry notifications (CRM-Forged C10)
  referenceId?: UUID; // Job, invoice, etc.
  createdAt: Date;
  updatedAt: Date;
}
