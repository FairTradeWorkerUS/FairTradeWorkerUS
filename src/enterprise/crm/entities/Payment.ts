// Enterprise CRM Core - Payment Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'CREDIT_CARD' | 'ACH' | 'WIRE' | 'CHECK' | 'CRYPTO';

export interface Payment {
  id: UUID;
  accountId: UUID;
  invoiceId?: UUID;
  amountCents: Cents;
  status: PaymentStatus;
  method: PaymentMethod;
  processorTransactionId?: string;
  processedAt?: Date;
  refundedAt?: Date;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
