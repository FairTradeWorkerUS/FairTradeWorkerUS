// Enterprise CRM Core - Contract Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents, ISODateString } from '@/enterprise/crm/types/primitives';

export type ContractStatus = 'DRAFT' | 'ACTIVE' | 'EXPIRED' | 'TERMINATED';

export interface Contract {
  id: UUID;
  accountId: UUID;
  contractNumber: string;
  status: ContractStatus;
  startDate: Date;
  endDate: Date;
  totalValue: Cents;
  terms: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
