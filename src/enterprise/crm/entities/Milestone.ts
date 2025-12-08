// Enterprise CRM Core - Milestone Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export interface Milestone {
  id: UUID;
  projectId: UUID;
  name: string;
  description: string;
  targetDate: Date;
  completedDate?: Date;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
