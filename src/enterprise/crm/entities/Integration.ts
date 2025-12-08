// Enterprise CRM Core - Integration Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type IntegrationType = 
  | 'PAYMENT_PROCESSOR' 
  | 'EMAIL' 
  | 'CALENDAR' 
  | 'ACCOUNTING' 
  | 'STORAGE' 
  | 'COMMUNICATION';

export type IntegrationStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR' | 'CONFIGURING';

export interface Integration {
  id: UUID;
  accountId: UUID;
  type: IntegrationType;
  name: string;
  status: IntegrationStatus;
  provider: string; // e.g., 'stripe', 'gmail', 'quickbooks'
  configuration: Record<string, any>; // Encrypted
  lastSyncAt?: Date;
  syncFrequency?: string; // Cron expression
  webhookUrl?: string;
  errorMessage?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
