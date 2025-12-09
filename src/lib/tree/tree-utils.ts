// Enterprise CRM - Tree Utils
// v2.2.0-400K-CRUISE-CONTROL
// Tree data structure utilities

export interface TreeNode<T = any> {
  id: string;
  data: T;
  children?: TreeNode<T>[];
  parent?: TreeNode<T>;
}

export type TreeVisitor<T> = (node: TreeNode<T>) => void | boolean;

/**
 * Tree Utils
 * Utilities for working with tree structures
 */
export class TreeUtils {
  /**
   * Find node by ID
   */
  static find<T>(root: TreeNode<T>, id: string): TreeNode<T> | null {
    if (root.id === id) return root;

    if (root.children) {
      for (const child of root.children) {
        const found = this.find(child, id);
        if (found) return found;
      }
    }

    return null;
  }

  /**
   * Traverse tree (pre-order)
   */
  static traversePreOrder<T>(root: TreeNode<T>, visitor: TreeVisitor<T>): void {
    const shouldContinue = visitor(root);
    if (shouldContinue === false) return;

    if (root.children) {
      for (const child of root.children) {
        this.traversePreOrder(child, visitor);
      }
    }
  }

  /**
   * Traverse tree (post-order)
   */
  static traversePostOrder<T>(root: TreeNode<T>, visitor: TreeVisitor<T>): void {
    if (root.children) {
      for (const child of root.children) {
        this.traversePostOrder(child, visitor);
      }
    }

    visitor(root);
  }

  /**
   * Traverse tree (level-order / breadth-first)
   */
  static traverseLevelOrder<T>(root: TreeNode<T>, visitor: TreeVisitor<T>): void {
    const queue: TreeNode<T>[] = [root];

    while (queue.length > 0) {
      const node = queue.shift()!;
      const shouldContinue = visitor(node);
      if (shouldContinue === false) break;

      if (node.children) {
        queue.push(...node.children);
      }
    }
  }

  /**
   * Get all leaf nodes
   */
  static getLeaves<T>(root: TreeNode<T>): TreeNode<T>[] {
    const leaves: TreeNode<T>[] = [];

    this.traversePreOrder(root, node => {
      if (!node.children || node.children.length === 0) {
        leaves.push(node);
      }
    });

    return leaves;
  }

  /**
   * Get depth of node
   */
  static getDepth<T>(node: TreeNode<T>): number {
    let depth = 0;
    let current: TreeNode<T> | undefined = node;

    while (current?.parent) {
      depth++;
      current = current.parent;
    }

    return depth;
  }

  /**
   * Get height of tree
   */
  static getHeight<T>(root: TreeNode<T>): number {
    if (!root.children || root.children.length === 0) {
      return 0;
    }

    let maxHeight = 0;
    for (const child of root.children) {
      const height = this.getHeight(child);
      maxHeight = Math.max(maxHeight, height);
    }

    return maxHeight + 1;
  }

  /**
   * Build tree from flat list with parent references
   */
  static buildTree<T>(
    items: Array<{ id: string; parentId?: string | null; data: T }>
  ): TreeNode<T>[] {
    const nodeMap = new Map<string, TreeNode<T>>();
    const roots: TreeNode<T>[] = [];

    // Create all nodes
    for (const item of items) {
      nodeMap.set(item.id, {
        id: item.id,
        data: item.data,
        children: [],
      });
    }

    // Build tree structure
    for (const item of items) {
      const node = nodeMap.get(item.id)!;

      if (item.parentId && nodeMap.has(item.parentId)) {
        const parent = nodeMap.get(item.parentId)!;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
        node.parent = parent;
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  /**
   * Flatten tree to array
   */
  static flatten<T>(root: TreeNode<T>): TreeNode<T>[] {
    const result: TreeNode<T>[] = [];
    this.traversePreOrder(root, node => {
      result.push(node);
    });
    return result;
  }
}
