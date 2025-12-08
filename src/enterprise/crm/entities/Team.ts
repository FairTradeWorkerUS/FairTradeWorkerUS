// Enterprise CRM Core - Team Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type TeamRole = 'LEAD' | 'MEMBER' | 'OBSERVER';

export interface TeamMember {
  userId: UUID;
  role: TeamRole;
  joinedAt: Date;
  permissions: string[];
}

export interface Team {
  id: UUID;
  accountId: UUID;
  name: string;
  description?: string;
  members: TeamMember[];
  projectIds: UUID[];
  createdAt: Date;
  updatedAt: Date;
}
