// CRM-Forged C08: Workflow DAG executor with deterministic topological sort
// Replaces DFS with topological sort to prevent node skipping

export interface WorkflowNode {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'delay';
  condition?: {
    type: 'if' | 'else' | 'else-if';
    expression: string;
  };
  dependencies?: string[]; // Node IDs this node depends on
  executed?: boolean;
  result?: any;
}

export interface WorkflowDAG {
  nodes: WorkflowNode[];
  edges: Array<{ from: string; to: string }>; // Dependency edges
}

/**
 * Topological sort to determine execution order
 * Ensures all dependencies execute before dependent nodes
 */
export function topologicalSort(nodes: WorkflowNode[], edges: Array<{ from: string; to: string }>): string[] {
  // Build dependency graph
  const inDegree = new Map<string, number>();
  const adjacencyList = new Map<string, string[]>();

  // Initialize in-degree for all nodes
  nodes.forEach(node => {
    inDegree.set(node.id, 0);
    adjacencyList.set(node.id, []);
  });

  // Count in-degrees and build adjacency list
  edges.forEach(edge => {
    const currentInDegree = inDegree.get(edge.to) || 0;
    inDegree.set(edge.to, currentInDegree + 1);
    
    const neighbors = adjacencyList.get(edge.from) || [];
    neighbors.push(edge.to);
    adjacencyList.set(edge.from, neighbors);
  });

  // Kahn's algorithm for topological sort
  const queue: string[] = [];
  const result: string[] = [];

  // Find all nodes with no incoming edges
  inDegree.forEach((degree, nodeId) => {
    if (degree === 0) {
      queue.push(nodeId);
    }
  });

  while (queue.length > 0) {
    // Sort queue for deterministic order (by node ID)
    queue.sort();
    
    const current = queue.shift()!;
    result.push(current);

    // Reduce in-degree for neighbors
    const neighbors = adjacencyList.get(current) || [];
    neighbors.forEach(neighborId => {
      const currentInDegree = inDegree.get(neighborId)!;
      inDegree.set(neighborId, currentInDegree - 1);
      
      if (currentInDegree === 1) {
        queue.push(neighborId);
      }
    });
  }

  // Check for cycles
  if (result.length !== nodes.length) {
    throw new Error('Workflow DAG contains cycles');
  }

  return result;
}

/**
 * Execute workflow DAG with deterministic order
 * CRM-Forged C08: Uses topological sort instead of DFS to prevent skipping
 */
export async function executeWorkflowDAG(dag: WorkflowDAG): Promise<Map<string, any>> {
  const executionOrder = topologicalSort(dag.nodes, dag.edges);
  const results = new Map<string, any>();
  const visited = new Set<string>();

  // Mark all nodes as not executed
  dag.nodes.forEach(node => {
    node.executed = false;
  });

  for (const nodeId of executionOrder) {
    const node = dag.nodes.find(n => n.id === nodeId);
    if (!node) continue;

    // Check if all dependencies executed
    const dependencies = dag.edges
      .filter(e => e.to === nodeId)
      .map(e => e.from);

    const allDependenciesExecuted = dependencies.every(depId => {
      const depNode = dag.nodes.find(n => n.id === depId);
      return depNode?.executed === true;
    });

    if (!allDependenciesExecuted && dependencies.length > 0) {
      console.warn(`[Workflow] Node ${nodeId} skipped - dependencies not met`);
      continue;
    }

    // Execute node (within transaction in production)
    try {
      visited.add(nodeId);
      
      // Execute based on node type
      let result: any;
      switch (node.type) {
        case 'trigger':
          result = await executeTrigger(node);
          break;
        case 'action':
          result = await executeAction(node, results);
          break;
        case 'condition':
          result = await executeCondition(node, results);
          break;
        case 'delay':
          result = await executeDelay(node);
          break;
      }

      node.executed = true;
      node.result = result;
      results.set(nodeId, result);
    } catch (error) {
      console.error(`[Workflow] Node ${nodeId} execution failed:`, error);
      throw error;
    }
  }

  // Verify all nodes executed (no skips)
  const unexecuted = dag.nodes.filter(n => !n.executed && !visited.has(n.id));
  if (unexecuted.length > 0) {
    console.warn(`[Workflow] Unexecuted nodes:`, unexecuted.map(n => n.id));
  }

  return results;
}

// Placeholder execution functions
async function executeTrigger(node: WorkflowNode): Promise<any> {
  return { triggered: true };
}

async function executeAction(node: WorkflowNode, context: Map<string, any>): Promise<any> {
  return { action: 'executed' };
}

async function executeCondition(node: WorkflowNode, context: Map<string, any>): Promise<boolean> {
  // Evaluate condition expression
  if (!node.condition) return true;
  
  // In production, use safe expression evaluator
  // For now, return true
  return true;
}

async function executeDelay(node: WorkflowNode): Promise<any> {
  // Delay execution
  await new Promise(resolve => setTimeout(resolve, 1000));
  return { delayed: true };
}
