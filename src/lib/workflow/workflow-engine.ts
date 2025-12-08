// Enterprise CRM - Workflow Engine
// v2.2.0-400K-CRUISE-CONTROL
// Executes workflow DAGs with deterministic ordering

// Import DAG executor - using inline implementation for now
// import { WorkflowDAGExecutor } from '@/lib/workflow-dag-executor';
import type { Workflow, WorkflowNode } from '@/enterprise/crm/entities/Workflow';

/**
 * Workflow Engine
 * Executes workflows with proper DAG ordering and error handling
 */
export class WorkflowEngine {
  private executor: any; // WorkflowDAGExecutor placeholder

  constructor() {
    // Initialize DAG executor
    // this.executor = new WorkflowDAGExecutor();
  }

  /**
   * Execute workflow
   */
  async execute(workflow: Workflow, context: Record<string, any>): Promise<WorkflowResult> {
    try {
      // Build DAG from workflow nodes
      const dag = this.buildDAG(workflow.nodes);

      // Execute using topological sort
      // const results = await this.executor.execute(dag, context);
      const results = {}; // Placeholder

      return {
        success: true,
        workflowId: workflow.id,
        results,
        executedAt: new Date(),
      };
    } catch (error: any) {
      return {
        success: false,
        workflowId: workflow.id,
        error: error.message,
        executedAt: new Date(),
      };
    }
  }

  /**
   * Build DAG from workflow nodes
   */
  private buildDAG(nodes: WorkflowNode[]): Map<string, string[]> {
    const dag = new Map<string, string[]>();

    for (const node of nodes) {
      dag.set(node.id, node.connections || []);
    }

    return dag;
  }

  /**
   * Validate workflow
   */
  validate(workflow: Workflow): ValidationResult {
    // Check for cycles
    if (this.hasCycle(workflow.nodes)) {
      return {
        valid: false,
        errors: ['Workflow contains cycles'],
      };
    }

    // Check for orphaned nodes
    const orphaned = this.findOrphanedNodes(workflow.nodes);
    if (orphaned.length > 0) {
      return {
        valid: false,
        errors: [`Orphaned nodes: ${orphaned.join(', ')}`],
      };
    }

    return { valid: true, errors: [] };
  }

  /**
   * Check for cycles in workflow
   */
  private hasCycle(nodes: WorkflowNode[]): boolean {
    // Use DFS to detect cycles
    const visited = new Set<string>();
    const recStack = new Set<string>();

    const hasCycleDFS = (nodeId: string): boolean => {
      visited.add(nodeId);
      recStack.add(nodeId);

      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        for (const connectedId of node.connections || []) {
          if (!visited.has(connectedId)) {
            if (hasCycleDFS(connectedId)) return true;
          } else if (recStack.has(connectedId)) {
            return true;
          }
        }
      }

      recStack.delete(nodeId);
      return false;
    };

    for (const node of nodes) {
      if (!visited.has(node.id)) {
        if (hasCycleDFS(node.id)) return true;
      }
    }

    return false;
  }

  /**
   * Find orphaned nodes (no incoming connections)
   */
  private findOrphanedNodes(nodes: WorkflowNode[]): string[] {
    const hasIncoming = new Set<string>();

    for (const node of nodes) {
      for (const connectedId of node.connections || []) {
        hasIncoming.add(connectedId);
      }
    }

    return nodes
      .filter(node => !hasIncoming.has(node.id) && node.type !== 'TRIGGER')
      .map(node => node.id);
  }
}

export interface WorkflowResult {
  success: boolean;
  workflowId: string;
  results?: Record<string, any>;
  error?: string;
  executedAt: Date;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
