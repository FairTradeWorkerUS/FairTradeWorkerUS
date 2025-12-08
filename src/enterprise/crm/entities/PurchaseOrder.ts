// Enterprise CRM Core - Purchase Order Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type PurchaseOrderStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';

export interface PurchaseOrderLineItem {
  id: UUID;
  inventoryItemId?: UUID;
  description: string;
  quantity: number;
  unitPriceCents: Cents;
  totalCents: Cents;
}

export interface PurchaseOrder {
  id: UUID;
  accountId: UUID;
  vendorId: UUID;
  projectId?: UUID;
  poNumber: string;
  status: PurchaseOrderStatus;
  lineItems: PurchaseOrderLineItem[];
  subtotalCents: Cents;
  taxCents: Cents;
  shippingCents: Cents;
  totalCents: Cents;
  orderedAt?: Date;
  expectedDeliveryDate?: Date;
  receivedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
