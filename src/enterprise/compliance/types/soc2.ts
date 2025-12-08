// Compliance & Audit - SOC-2 Types
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, ISODateString } from '@/enterprise/crm/types/primitives';

export type SOC2TrustServiceCriteria = 
  | 'CC1' | 'CC2' | 'CC3' | 'CC4' | 'CC5' | 'CC6' | 'CC7' | 'CC8' | 'CC9';

export type ComplianceStatus = 'COMPLIANT' | 'NON_COMPLIANT' | 'PENDING' | 'NOT_APPLICABLE';

export interface SOC2Metadata {
  accountId: UUID;
  controls: SOC2Control[];
  lastAuditDate?: ISODateString;
  nextAuditDate: ISODateString;
  overallStatus: ComplianceStatus;
  evidenceLocation: string; // S3/Storage path
}

export interface SOC2Control {
  id: string; // e.g., "CC1.1"
  criteria: SOC2TrustServiceCriteria;
  status: ComplianceStatus;
  evidence: ControlEvidence[];
  lastVerified: ISODateString;
}

export interface ControlEvidence {
  id: UUID;
  controlId: string;
  evidenceType: 'LOG' | 'SCREENSHOT' | 'CONFIG' | 'TEST_RESULT';
  evidenceData: string; // Base64 or reference
  collectedAt: ISODateString;
  collectedBy: UUID; // User ID
}
