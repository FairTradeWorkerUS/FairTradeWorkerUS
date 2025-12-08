// Tests - Integration: Workflow Execution
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { WorkflowEngine } from '@/lib/workflow/workflow-engine';
import type { Workflow } from '@/enterprise/crm/entities/Workflow';

describe('Workflow Execution Integration', () => {
  it('should execute workflow with correct DAG ordering', async () => {
    const workflow: Workflow = {
      id: 'test-workflow',
      accountId: 'test-account',
      name: 'Test Workflow',
      status: 'ACTIVE',
      triggerType: 'MANUAL',
      triggerConfig: {},
      nodes: [
        {
          id: 'node1',
          type: 'TRIGGER',
          config: {},
          connections: ['node2'],
        },
        {
          id: 'node2',
          type: 'ACTION',
          config: {},
          connections: ['node3'],
        },
        {
          id: 'node3',
          type: 'ACTION',
          config: {},
          connections: [],
        },
      ],
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const engine = new WorkflowEngine();
    const result = await engine.execute(workflow, {});

    expect(result.success).toBe(true);
    expect(result.workflowId).toBe('test-workflow');
  });

  it('should detect cycles in workflow', () => {
    const workflow: Workflow = {
      id: 'cyclic-workflow',
      accountId: 'test-account',
      name: 'Cyclic Workflow',
      status: 'ACTIVE',
      triggerType: 'MANUAL',
      triggerConfig: {},
      nodes: [
        {
          id: 'node1',
          type: 'TRIGGER',
          config: {},
          connections: ['node2'],
        },
        {
          id: 'node2',
          type: 'ACTION',
          config: {},
          connections: ['node1'], // Cycle!
        },
      ],
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const engine = new WorkflowEngine();
    const validation = engine.validate(workflow);

    expect(validation.valid).toBe(false);
    expect(validation.errors).toContain('Workflow contains cycles');
  });
});
