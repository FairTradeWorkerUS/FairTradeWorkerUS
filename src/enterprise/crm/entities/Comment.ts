// Enterprise CRM Core - Comment Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type CommentType = 
  | 'JOB' 
  | 'PROJECT' 
  | 'TASK' 
  | 'INVOICE' 
  | 'OPPORTUNITY' 
  | 'LEAD';

export interface Comment {
  id: UUID;
  accountId: UUID;
  entityType: CommentType;
  entityId: UUID;
  userId: UUID;
  content: string;
  isInternal: boolean;
  attachments: string[]; // Attachment URLs
  parentCommentId?: UUID; // For threaded comments
  replies: UUID[]; // Child comment IDs
  edited: boolean;
  editedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
