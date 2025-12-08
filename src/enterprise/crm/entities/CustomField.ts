// Enterprise CRM Core - Custom Field Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type CustomFieldType = 
  | 'TEXT' 
  | 'NUMBER' 
  | 'DATE' 
  | 'BOOLEAN' 
  | 'SELECT' 
  | 'MULTISELECT' 
  | 'URL' 
  | 'EMAIL';

export interface CustomField {
  id: UUID;
  accountId: UUID;
  name: string;
  label: string;
  type: CustomFieldType;
  entityType: string; // Which entity this field belongs to
  required: boolean;
  defaultValue?: any;
  options?: string[]; // For SELECT/MULTISELECT
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}
