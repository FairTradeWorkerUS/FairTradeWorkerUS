// Enterprise CRM Core - Tag Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type TagColor = 
  | 'RED' 
  | 'ORANGE' 
  | 'YELLOW' 
  | 'GREEN' 
  | 'BLUE' 
  | 'PURPLE' 
  | 'PINK' 
  | 'GRAY';

export interface Tag {
  id: UUID;
  accountId: UUID;
  name: string;
  color: TagColor;
  category?: string;
  entityTypes: string[]; // Which entity types this tag can be applied to
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}
