// Enterprise CRM Core - Opportunity Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents, Percentage } from '@/enterprise/crm/types/primitives';

export type OpportunityStage = 
  | 'LEAD' 
  | 'QUALIFIED' 
  | 'PROPOSAL' 
  | 'NEGOTIATION' 
  | 'WON' 
  | 'LOST';

export interface Opportunity {
  id: UUID;
  accountId: UUID;
  name: string;
  stage: OpportunityStage;
  amount: Cents;
  probability: Percentage; // 0-100
  expectedCloseDate: Date;
  actualCloseDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}
