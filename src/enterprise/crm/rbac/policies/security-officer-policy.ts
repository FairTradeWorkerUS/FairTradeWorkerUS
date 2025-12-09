// Enterprise CRM - RBAC: Security Officer Policy
// v2.2.0-400K-CRUISE-CONTROL
// Security officer role permissions

import { CasbinPolicy } from '../types';

export const securityOfficerPolicy: CasbinPolicy = {
  p: [
    // Audit and security logs
    ['security_officer', 'audit_logs', 'read', '*'],
    ['security_officer', 'security_events', 'read', '*'],
    ['security_officer', 'access_logs', 'read', '*'],
    
    // Security configuration
    ['security_officer', 'security_config', 'read', '*'],
    ['security_officer', 'security_config', 'write', '*'],
    ['security_officer', 'security_policies', 'read', '*'],
    ['security_officer', 'security_policies', 'write', '*'],
    
    // User access management
    ['security_officer', 'users', 'read', '*'],
    ['security_officer', 'users', 'write', '*'], // Enable/disable accounts
    ['security_officer', 'roles', 'read', '*'],
    
    // Compliance and risk
    ['security_officer', 'compliance_reports', 'read', '*'],
    ['security_officer', 'risk_assessments', 'read', '*'],
    ['security_officer', 'risk_assessments', 'write', '*'],
    
    // Incident management
    ['security_officer', 'security_incidents', 'read', '*'],
    ['security_officer', 'security_incidents', 'write', '*'],
    ['security_officer', 'security_incidents', 'delete', '*'],
  ],
  g: [
    ['security_officer', 'user'],
  ],
};
