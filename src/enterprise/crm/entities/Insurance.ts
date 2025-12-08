// Enterprise CRM Core - Insurance Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type InsuranceType = 'LIABILITY' | 'WORKERS_COMP' | 'VEHICLE' | 'EQUIPMENT' | 'PROPERTY';

export type InsuranceStatus = 'ACTIVE' | 'EXPIRED' | 'PENDING' | 'CANCELLED';

export interface Insurance {
  id: UUID;
  accountId: UUID;
  type: InsuranceType;
  provider: string;
  policyNumber: string;
  status: InsuranceStatus;
  coverageAmountCents: Cents;
  premiumCents: Cents;
  premiumFrequency: 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  effectiveDate: Date;
  expirationDate: Date;
  renewalDate?: Date;
  documentUrl?: string;
  agentName?: string;
  agentContact?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
