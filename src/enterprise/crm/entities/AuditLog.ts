// Enterprise CRM Core - Audit Log Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type AuditAction = 
  | 'CREATE' 
  | 'UPDATE' 
  | 'DELETE' 
  | 'VIEW' 
  | 'EXPORT' 
  | 'LOGIN' 
  | 'LOGOUT';

export interface AuditLog {
  id: UUID;
  accountId: UUID;
  userId: UUID;
  action: AuditAction;
  entityType: string;
  entityId: UUID;
  changes?: Record<string, { old: any; new: any }>;
  ipAddress?: string;
  userAgent?: string;
  metadata: Record<string, any>;
  timestamp: Date;
}
