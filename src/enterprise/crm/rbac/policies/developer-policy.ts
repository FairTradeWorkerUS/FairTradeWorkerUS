// Enterprise CRM - RBAC: Developer Policy
// v2.2.0-400K-CRUISE-CONTROL
// Developer role permissions

import { CasbinPolicy } from '../types';

export const developerPolicy: CasbinPolicy = {
  p: [
    // Code and configuration
    ['developer', 'code', 'read', '*'],
    ['developer', 'code', 'write', 'own'],
    ['developer', 'config', 'read', '*'],
    ['developer', 'config', 'write', 'team'],
    
    // API access
    ['developer', 'api_endpoints', 'read', '*'],
    ['developer', 'api_keys', 'read', 'own'],
    ['developer', 'api_keys', 'write', 'own'],
    
    // System logs (for debugging)
    ['developer', 'system_logs', 'read', '*'],
    ['developer', 'error_logs', 'read', '*'],
    
    // Development environments
    ['developer', 'dev_environments', 'read', '*'],
    ['developer', 'dev_environments', 'write', 'own'],
    
    // Test data
    ['developer', 'test_data', 'read', '*'],
    ['developer', 'test_data', 'write', '*'],
    
    // Read-only access to production data schema
    ['developer', 'schema', 'read', '*'],
    ['developer', 'entities', 'read', '*'], // For understanding data model
  ],
  g: [
    ['developer', 'user'],
  ],
};
