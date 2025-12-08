// Enterprise CRM Core - Template Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type TemplateType = 
  | 'QUOTE' 
  | 'INVOICE' 
  | 'CONTRACT' 
  | 'PROPOSAL' 
  | 'REPORT';

export interface Template {
  id: UUID;
  accountId: UUID;
  name: string;
  type: TemplateType;
  description?: string;
  content: string; // HTML or structured data
  variables: string[]; // Available template variables
  defaultValues: Record<string, any>;
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}
