// Enterprise CRM Core - Inventory Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type InventoryStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';

export interface InventoryItem {
  id: UUID;
  accountId: UUID;
  sku: string;
  name: string;
  description: string;
  category: string;
  unit: string; // 'each', 'ft', 'lb', etc.
  quantityOnHand: number;
  quantityReserved: number;
  reorderPoint: number;
  reorderQuantity: number;
  unitCostCents: number;
  status: InventoryStatus;
  location?: string;
  supplier?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
