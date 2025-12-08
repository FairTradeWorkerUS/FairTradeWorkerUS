// Enterprise CRM Core - Lead Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents, Percentage } from '@/enterprise/crm/types/primitives';

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'WON' | 'LOST';

export interface Lead {
  id: UUID;
  accountId: UUID;
  source: string;
  status: LeadStatus;
  score: number; // 0-100
  amount: Cents;
  probability: Percentage;
  expectedCloseDate: Date;
  actualCloseDate?: Date;
  notes: string;
  assignedTo?: UUID;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
