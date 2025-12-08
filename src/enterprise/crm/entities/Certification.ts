// Enterprise CRM Core - Certification Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type CertificationStatus = 'ACTIVE' | 'EXPIRED' | 'PENDING_RENEWAL' | 'REVOKED';

export interface Certification {
  id: UUID;
  accountId: UUID;
  userId?: UUID; // Individual certification
  name: string;
  issuingOrganization: string;
  certificationNumber: string;
  issueDate: Date;
  expirationDate?: Date;
  status: CertificationStatus;
  verificationUrl?: string;
  documentUrl?: string;
  renewalRequired: boolean;
  renewalPeriodMonths?: number;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
