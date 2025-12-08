// Enterprise CRM Core - Task Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | 'CANCELLED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Task {
  id: UUID;
  projectId: UUID;
  accountId: UUID;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo?: UUID;
  estimatedHours?: number;
  actualHours?: number;
  estimatedCostCents?: Cents;
  actualCostCents?: Cents;
  dueDate?: Date;
  completedAt?: Date;
  dependencies: UUID[]; // Task IDs
  createdAt: Date;
  updatedAt: Date;
}
