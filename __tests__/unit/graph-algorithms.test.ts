// Tests - Unit: Graph Algorithms
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { GraphAlgorithms, Graph } from '@/lib/graph/graph-algorithms';

describe('Graph Algorithms', () => {
  const createTestGraph = (): Graph => {
    const graph: Graph = {
      nodes: new Map([
        ['A', { id: 'A', data: 'A' }],
        ['B', { id: 'B', data: 'B' }],
        ['C', { id: 'C', data: 'C' }],
        ['D', { id: 'D', data: 'D' }],
      ]),
      edges: new Map([
        ['A', [{ from: 'A', to: 'B' }, { from: 'A', to: 'C' }]],
        ['B', [{ from: 'B', to: 'D' }]],
        ['C', [{ from: 'C', to: 'D' }]],
      ]),
    };
    return graph;
  };

  it('should perform BFS', () => {
    const graph = createTestGraph();
    const visited: string[] = [];

    GraphAlgorithms.bfs(graph, 'A', node => {
      visited.push(node.id);
    });

    expect(visited).toContain('A');
    expect(visited).toContain('B');
    expect(visited).toContain('C');
    expect(visited).toContain('D');
  });

  it('should perform DFS', () => {
    const graph = createTestGraph();
    const visited: string[] = [];

    GraphAlgorithms.dfs(graph, 'A', node => {
      visited.push(node.id);
    });

    expect(visited.length).toBeGreaterThan(0);
    expect(visited).toContain('A');
  });

  it('should perform topological sort', () => {
    const graph = createTestGraph();
    const sorted = GraphAlgorithms.topologicalSort(graph);

    expect(sorted.length).toBe(4);
    expect(sorted.map(n => n.id)).toContain('A');
  });

  it('should find shortest path', () => {
    const graph: Graph = {
      nodes: new Map([
        ['A', { id: 'A', data: 'A' }],
        ['B', { id: 'B', data: 'B' }],
        ['C', { id: 'C', data: 'C' }],
      ]),
      edges: new Map([
        ['A', [{ from: 'A', to: 'B', weight: 1 }, { from: 'A', to: 'C', weight: 5 }]],
        ['B', [{ from: 'B', to: 'C', weight: 2 }]],
      ]),
    };

    const result = GraphAlgorithms.shortestPath(graph, 'A', 'C');
    expect(result).toBeDefined();
    expect(result?.path).toContain('A');
    expect(result?.path).toContain('C');
  });
});
