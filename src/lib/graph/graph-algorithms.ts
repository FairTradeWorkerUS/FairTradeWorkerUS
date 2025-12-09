// Enterprise CRM - Graph Algorithms
// v2.2.0-400K-CRUISE-CONTROL
// Graph traversal and algorithm utilities

export interface GraphNode<T = any> {
  id: string;
  data: T;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight?: number;
}

export interface Graph<T = any> {
  nodes: Map<string, GraphNode<T>>;
  edges: Map<string, GraphEdge[]>;
}

/**
 * Graph Algorithms
 * Graph traversal and algorithm utilities
 */
export class GraphAlgorithms {
  /**
   * Breadth-first search
   */
  static bfs<T>(
    graph: Graph<T>,
    startId: string,
    visitor: (node: GraphNode<T>) => boolean | void
  ): void {
    const visited = new Set<string>();
    const queue: string[] = [startId];

    while (queue.length > 0) {
      const nodeId = queue.shift()!;
      if (visited.has(nodeId)) continue;

      visited.add(nodeId);
      const node = graph.nodes.get(nodeId);
      if (!node) continue;

      const shouldContinue = visitor(node);
      if (shouldContinue === false) break;

      const edges = graph.edges.get(nodeId) || [];
      for (const edge of edges) {
        if (!visited.has(edge.to)) {
          queue.push(edge.to);
        }
      }
    }
  }

  /**
   * Depth-first search
   */
  static dfs<T>(
    graph: Graph<T>,
    startId: string,
    visitor: (node: GraphNode<T>) => boolean | void
  ): void {
    const visited = new Set<string>();

    const visit = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const node = graph.nodes.get(nodeId);
      if (!node) return;

      const shouldContinue = visitor(node);
      if (shouldContinue === false) return;

      const edges = graph.edges.get(nodeId) || [];
      for (const edge of edges) {
        visit(edge.to);
      }
    };

    visit(startId);
  }

  /**
   * Topological sort
   */
  static topologicalSort<T>(graph: Graph<T>): GraphNode<T>[] {
    const visited = new Set<string>();
    const result: GraphNode<T>[] = [];

    const visit = (nodeId: string) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const edges = graph.edges.get(nodeId) || [];
      for (const edge of edges) {
        visit(edge.to);
      }

      const node = graph.nodes.get(nodeId);
      if (node) {
        result.push(node);
      }
    };

    for (const nodeId of graph.nodes.keys()) {
      if (!visited.has(nodeId)) {
        visit(nodeId);
      }
    }

    return result.reverse();
  }

  /**
   * Find shortest path (Dijkstra's algorithm)
   */
  static shortestPath(
    graph: Graph,
    startId: string,
    endId: string
  ): { path: string[]; distance: number } | null {
    const distances = new Map<string, number>();
    const previous = new Map<string, string | null>();
    const unvisited = new Set<string>();

    // Initialize distances
    for (const nodeId of graph.nodes.keys()) {
      distances.set(nodeId, Infinity);
      previous.set(nodeId, null);
      unvisited.add(nodeId);
    }
    distances.set(startId, 0);

    while (unvisited.size > 0) {
      // Find unvisited node with smallest distance
      let current: string | null = null;
      let minDistance = Infinity;

      for (const nodeId of unvisited) {
        const distance = distances.get(nodeId)!;
        if (distance < minDistance) {
          minDistance = distance;
          current = nodeId;
        }
      }

      if (!current || minDistance === Infinity) break;
      unvisited.delete(current);

      if (current === endId) {
        // Reconstruct path
        const path: string[] = [];
        let node: string | null = endId;
        while (node !== null) {
          path.unshift(node);
          node = previous.get(node) || null;
        }
        return { path, distance: minDistance };
      }

      // Update distances to neighbors
      const edges = graph.edges.get(current) || [];
      for (const edge of edges) {
        if (unvisited.has(edge.to)) {
          const weight = edge.weight || 1;
          const alt = minDistance + weight;
          const currentDistance = distances.get(edge.to)!;

          if (alt < currentDistance) {
            distances.set(edge.to, alt);
            previous.set(edge.to, current);
          }
        }
      }
    }

    return null; // No path found
  }
}
