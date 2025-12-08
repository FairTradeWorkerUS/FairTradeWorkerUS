// Enterprise CRM Core - Document Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type DocumentType = 
  | 'CONTRACT' 
  | 'INVOICE' 
  | 'RECEIPT' 
  | 'PERMIT' 
  | 'LICENSE' 
  | 'INSURANCE' 
  | 'PHOTO' 
  | 'OTHER';

export type DocumentStatus = 'UPLOADING' | 'PROCESSING' | 'READY' | 'ERROR';

export interface Document {
  id: UUID;
  accountId: UUID;
  projectId?: UUID;
  type: DocumentType;
  name: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  storageUrl: string;
  storagePath: string;
  hash: string; // SHA-256
  uploadedBy: UUID;
  uploadedAt: Date;
  metadata: Record<string, any>;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}
