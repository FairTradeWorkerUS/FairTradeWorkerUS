// Enterprise CRM Core - Email Template Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type EmailTemplateCategory = 
  | 'LEAD_NURTURE' 
  | 'SALES' 
  | 'ONBOARDING' 
  | 'SUPPORT' 
  | 'MARKETING' 
  | 'SYSTEM';

export interface EmailTemplate {
  id: UUID;
  accountId: UUID;
  name: string;
  category: EmailTemplateCategory;
  subject: string;
  body: string; // HTML or plain text
  variables: string[]; // Available template variables
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}
