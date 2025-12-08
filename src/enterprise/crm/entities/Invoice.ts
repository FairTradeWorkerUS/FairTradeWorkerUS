// Enterprise CRM Core - Invoice Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface Invoice {
  id: UUID;
  accountId: UUID;
  quoteId?: UUID;
  invoiceNumber: string;
  status: InvoiceStatus;
  lineItems: Array<{
    id: UUID;
    description: string;
    quantity: number;
    unitPriceCents: Cents;
    totalCents: Cents;
  }>;
  subtotalCents: Cents;
  taxCents: Cents;
  taxVersion: string; // For stale tax prevention (CRM-Forged C03)
  totalCents: Cents;
  dueDate: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
