// Enterprise CRM Core - Vendor Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Email, PhoneNumber } from '@/enterprise/crm/types/primitives';

export type VendorStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Vendor {
  id: UUID;
  accountId: UUID;
  name: string;
  contactName?: string;
  email?: Email;
  phone?: PhoneNumber;
  address?: string;
  taxId?: string;
  status: VendorStatus;
  rating?: number; // 0-5
  categories: string[];
  paymentTerms?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
