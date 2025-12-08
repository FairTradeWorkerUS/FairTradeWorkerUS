// Enterprise CRM Core - Bid Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type BidStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface BidLineItem {
  id: UUID;
  description: string;
  quantity: number;
  unitPriceCents: Cents;
  totalCents: Cents;
  category: 'labor' | 'materials' | 'equipment' | 'overhead' | 'profit';
}

export interface Bid {
  id: UUID;
  accountId: UUID; // Contractor submitting bid
  jobId: UUID;
  status: BidStatus;
  lineItems: BidLineItem[];
  subtotalCents: Cents;
  taxCents: Cents;
  totalCents: Cents;
  validUntil: Date;
  estimatedStartDate?: Date;
  estimatedCompletionDate?: Date;
  notes?: string;
  submittedAt?: Date;
  reviewedAt?: Date;
  acceptedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
