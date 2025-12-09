// Enterprise CRM - RBAC: Auditor Policy
// v2.2.0-400K-CRUISE-CONTROL
// Auditor role permissions (read-only)

import { CasbinPolicy } from '../types';

export const auditorPolicy: CasbinPolicy = {
  p: [
    // Read-only access to all audit-related data
    ['auditor', 'audit_logs', 'read', '*'],
    ['auditor', 'audit_trails', 'read', '*'],
    ['auditor', 'transactions', 'read', '*'],
    ['auditor', 'financial_records', 'read', '*'],
    
    // Read compliance data
    ['auditor', 'compliance_reports', 'read', '*'],
    ['auditor', 'regulatory_reports', 'read', '*'],
    
    // Read security events
    ['auditor', 'security_events', 'read', '*'],
    ['auditor', 'access_logs', 'read', '*'],
    
    // Read user activity
    ['auditor', 'user_activity', 'read', '*'],
    ['auditor', 'system_logs', 'read', '*'],
    
    // Read configuration (for audit purposes)
    ['auditor', 'config', 'read', '*'],
    ['auditor', 'policies', 'read', '*'],
  ],
  g: [
    ['auditor', 'read_only'],
  ],
};
