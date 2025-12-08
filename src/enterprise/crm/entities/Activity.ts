// Enterprise CRM Core - Activity Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type ActivityType = 
  | 'CALL' 
  | 'EMAIL' 
  | 'MEETING' 
  | 'TASK' 
  | 'NOTE' 
  | 'EVENT';

export type ActivityStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Activity {
  id: UUID;
  accountId: UUID;
  type: ActivityType;
  status: ActivityStatus;
  title: string;
  description?: string;
  assignedTo?: UUID;
  relatedEntityType?: string;
  relatedEntityId?: UUID;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  actualStart?: Date;
  actualEnd?: Date;
  outcome?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
