// Enterprise CRM Core - Workflow Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type WorkflowStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ERROR';

export type WorkflowTriggerType = 
  | 'EVENT' 
  | 'SCHEDULE' 
  | 'MANUAL' 
  | 'WEBHOOK' 
  | 'API';

export interface WorkflowNode {
  id: UUID;
  type: 'TRIGGER' | 'ACTION' | 'CONDITION' | 'LOOP' | 'DELAY';
  config: Record<string, any>;
  connections: UUID[]; // Connected node IDs
}

export interface Workflow {
  id: UUID;
  accountId: UUID;
  name: string;
  description: string;
  status: WorkflowStatus;
  triggerType: WorkflowTriggerType;
  triggerConfig: Record<string, any>;
  nodes: WorkflowNode[];
  version: number;
  createdAt: Date;
  updatedAt: Date;
}
