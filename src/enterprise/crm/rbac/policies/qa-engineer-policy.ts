// Enterprise CRM - RBAC: QA Engineer Policy
// v2.2.0-400K-CRUISE-CONTROL
// QA engineer role permissions

import { CasbinPolicy } from '../types';

export const qaEngineerPolicy: CasbinPolicy = {
  p: [
    // Test management
    ['qa_engineer', 'test_cases', 'read', '*'],
    ['qa_engineer', 'test_cases', 'write', '*'],
    ['qa_engineer', 'test_runs', 'read', '*'],
    ['qa_engineer', 'test_runs', 'write', '*'],
    
    // Bug tracking
    ['qa_engineer', 'bugs', 'read', '*'],
    ['qa_engineer', 'bugs', 'write', '*'],
    ['qa_engineer', 'bugs', 'delete', 'own'],
    
    // Read access to entities for testing
    ['qa_engineer', 'accounts', 'read', '*'],
    ['qa_engineer', 'contacts', 'read', '*'],
    ['qa_engineer', 'projects', 'read', '*'],
    ['qa_engineer', 'opportunities', 'read', '*'],
    
    // Test data management
    ['qa_engineer', 'test_data', 'read', '*'],
    ['qa_engineer', 'test_data', 'write', '*'],
    ['qa_engineer', 'test_data', 'delete', '*'],
    
    // Test environments
    ['qa_engineer', 'test_environments', 'read', '*'],
  ],
  g: [
    ['qa_engineer', 'user'],
  ],
};
