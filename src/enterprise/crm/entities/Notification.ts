// Enterprise CRM Core - Notification Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type NotificationType = 
  | 'EMAIL' 
  | 'SMS' 
  | 'PUSH' 
  | 'IN_APP' 
  | 'WEBHOOK';

export type NotificationStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'READ';

export interface Notification {
  id: UUID;
  userId: UUID;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  body: string;
  actionUrl?: string;
  metadata: Record<string, any>;
  sentAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
