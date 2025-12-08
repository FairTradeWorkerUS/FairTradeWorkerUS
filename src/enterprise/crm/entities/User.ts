// Enterprise CRM Core - User Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Email, PhoneNumber } from '@/enterprise/crm/types/primitives';

export type UserRole = 
  | 'ADMIN' 
  | 'MANAGER' 
  | 'CONTRACTOR' 
  | 'HOMEOWNER' 
  | 'VIEWER';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'DELETED';

export interface User {
  id: UUID;
  email: Email;
  phone?: PhoneNumber;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  accountId?: UUID; // Associated account
  permissions: string[];
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
