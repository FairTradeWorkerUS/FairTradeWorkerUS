// Enterprise CRM - RBAC: Compliance Officer Policy
// v2.2.0-400K-CRUISE-CONTROL
// Compliance officer role permissions

import { CasbinPolicy } from '../types';

export const complianceOfficerPolicy: CasbinPolicy = {
  p: [
    // Compliance documentation
    ['compliance_officer', 'compliance_docs', 'read', '*'],
    ['compliance_officer', 'compliance_docs', 'write', '*'],
    
    // Audit trails
    ['compliance_officer', 'audit_logs', 'read', '*'],
    ['compliance_officer', 'audit_trails', 'read', '*'],
    
    // Regulatory reports
    ['compliance_officer', 'regulatory_reports', 'read', '*'],
    ['compliance_officer', 'regulatory_reports', 'write', '*'],
    ['compliance_officer', 'regulatory_reports', 'delete', '*'],
    
    // Policy management
    ['compliance_officer', 'policies', 'read', '*'],
    ['compliance_officer', 'policies', 'write', '*'],
    
    // Controls and assessments
    ['compliance_officer', 'controls', 'read', '*'],
    ['compliance_officer', 'controls', 'write', '*'],
    ['compliance_officer', 'assessments', 'read', '*'],
    ['compliance_officer', 'assessments', 'write', '*'],
    
    // Data governance
    ['compliance_officer', 'data_classification', 'read', '*'],
    ['compliance_officer', 'data_classification', 'write', '*'],
  ],
  g: [
    ['compliance_officer', 'user'],
  ],
};
