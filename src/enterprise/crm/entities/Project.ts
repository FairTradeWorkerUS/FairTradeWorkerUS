// Enterprise CRM Core - Project Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents, Percentage } from '@/enterprise/crm/types/primitives';

export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';

export interface Project {
  id: UUID;
  accountId: UUID;
  name: string;
  description: string;
  status: ProjectStatus;
  budgetCents: Cents;
  spentCents: Cents;
  progress: Percentage; // 0-100
  startDate?: Date;
  endDate?: Date;
  actualEndDate?: Date;
  tasks: UUID[]; // Task IDs
  milestones: UUID[]; // Milestone IDs
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
