// Enterprise CRM Core - Time Entry Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export interface TimeEntry {
  id: UUID;
  accountId: UUID;
  projectId?: UUID;
  taskId?: UUID;
  userId: UUID;
  description: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  billable: boolean;
  hourlyRateCents?: number;
  approved: boolean;
  approvedBy?: UUID;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
