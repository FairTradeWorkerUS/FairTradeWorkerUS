// Enterprise CRM Core - Contact Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Email, PhoneNumber } from '@/enterprise/crm/types/primitives';

export interface Contact {
  id: UUID;
  accountId: UUID;
  firstName: string;
  lastName: string;
  email: Email;
  phone?: PhoneNumber;
  title?: string;
  department?: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}
