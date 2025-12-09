// Tests - Unit: Tree Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { TreeUtils, TreeNode } from '@/lib/tree/tree-utils';

describe('Tree Utils', () => {
  const createTestTree = (): TreeNode<string> => {
    return {
      id: 'root',
      data: 'root',
      children: [
        {
          id: 'child1',
          data: 'child1',
          children: [
            { id: 'grandchild1', data: 'grandchild1' },
          ],
        },
        {
          id: 'child2',
          data: 'child2',
        },
      ],
    };
  };

  it('should find node by ID', () => {
    const tree = createTestTree();
    const found = TreeUtils.find(tree, 'child1');

    expect(found).toBeDefined();
    expect(found?.id).toBe('child1');
  });

  it('should traverse pre-order', () => {
    const tree = createTestTree();
    const visited: string[] = [];

    TreeUtils.traversePreOrder(tree, node => {
      visited.push(node.id);
    });

    expect(visited[0]).toBe('root');
    expect(visited).toContain('child1');
    expect(visited).toContain('child2');
  });

  it('should get leaf nodes', () => {
    const tree = createTestTree();
    const leaves = TreeUtils.getLeaves(tree);

    expect(leaves.length).toBe(2);
    expect(leaves.some(l => l.id === 'grandchild1')).toBe(true);
    expect(leaves.some(l => l.id === 'child2')).toBe(true);
  });

  it('should calculate tree height', () => {
    const tree = createTestTree();
    const height = TreeUtils.getHeight(tree);

    expect(height).toBe(2);
  });

  it('should build tree from flat list', () => {
    const items = [
      { id: 'root', data: 'root' },
      { id: 'child1', parentId: 'root', data: 'child1' },
      { id: 'child2', parentId: 'root', data: 'child2' },
    ];

    const trees = TreeUtils.buildTree(items);
    expect(trees.length).toBe(1);
    expect(trees[0].children?.length).toBe(2);
  });
});
