// Enterprise CRM Core - Webhook Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type WebhookEvent = 
  | 'lead.created' 
  | 'lead.updated' 
  | 'invoice.paid' 
  | 'project.completed' 
  | 'payment.processed';

export type WebhookStatus = 'ACTIVE' | 'PAUSED' | 'ERROR';

export interface Webhook {
  id: UUID;
  accountId: UUID;
  url: string;
  events: WebhookEvent[];
  status: WebhookStatus;
  secret: string; // For signature verification
  headers: Record<string, string>;
  retryPolicy: {
    maxRetries: number;
    backoffMultiplier: number;
  };
  lastTriggeredAt?: Date;
  lastSuccessAt?: Date;
  lastErrorAt?: Date;
  lastErrorMessage?: string;
  successCount: number;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}
