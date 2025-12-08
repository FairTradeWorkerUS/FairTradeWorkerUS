// Enterprise CRM Core - Form Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type FormFieldType = 
  | 'TEXT' 
  | 'TEXTAREA' 
  | 'NUMBER' 
  | 'EMAIL' 
  | 'PHONE' 
  | 'DATE' 
  | 'SELECT' 
  | 'CHECKBOX' 
  | 'RADIO' 
  | 'FILE';

export interface FormField {
  id: UUID;
  name: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[]; // For SELECT, RADIO
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
}

export interface Form {
  id: UUID;
  accountId: UUID;
  name: string;
  description?: string;
  fields: FormField[];
  submitAction: string; // What happens on submit
  isActive: boolean;
  submissions: number;
  createdAt: Date;
  updatedAt: Date;
}
