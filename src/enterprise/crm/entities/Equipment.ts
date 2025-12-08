// Enterprise CRM Core - Equipment Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type EquipmentStatus = 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE' | 'RETIRED';

export type EquipmentType = 'VEHICLE' | 'TOOL' | 'MACHINERY' | 'ELECTRONIC' | 'OTHER';

export interface Equipment {
  id: UUID;
  accountId: UUID;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  serialNumber?: string;
  make?: string;
  model?: string;
  purchaseDate?: Date;
  purchasePriceCents?: Cents;
  currentValueCents?: Cents;
  location?: string;
  assignedTo?: UUID;
  maintenanceSchedule?: string; // Cron expression
  lastMaintenanceDate?: Date;
  nextMaintenanceDate?: Date;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
