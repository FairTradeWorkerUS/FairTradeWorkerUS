// Enterprise CRM Core - Quote Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type QuoteStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface QuoteLineItem {
  id: UUID;
  description: string;
  quantity: number;
  unitPriceCents: Cents; // Integer cents
  totalCents: Cents; // Integer cents
  category: 'labor' | 'materials' | 'equipment' | 'other';
}

export interface Quote {
  id: UUID;
  accountId: UUID;
  opportunityId?: UUID;
  quoteNumber: string;
  status: QuoteStatus;
  lineItems: QuoteLineItem[];
  subtotalCents: Cents;
  taxCents: Cents;
  totalCents: Cents;
  validUntil: Date;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
