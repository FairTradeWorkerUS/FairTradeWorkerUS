// Enterprise CRM - Permission Checker
// v2.2.0-400K-CRUISE-CONTROL
// Permission checking utilities

export interface Permission {
  resource: string;
  action: string;
  scope?: 'own' | 'team' | '*';
}

export interface UserPermissions {
  userId: string;
  roles: string[];
  permissions: Permission[];
}

/**
 * Permission Checker
 * Check user permissions
 */
export class PermissionChecker {
  /**
   * Check if user has permission
   */
  static hasPermission(
    userPermissions: UserPermissions,
    resource: string,
    action: string,
    scope?: 'own' | 'team' | '*'
  ): boolean {
    // Check direct permissions
    const directPermission = userPermissions.permissions.find(
      p => p.resource === resource && p.action === action
    );

    if (directPermission) {
      if (!scope) return true;
      if (scope === '*') return true;
      if (directPermission.scope === '*') return true;
      if (directPermission.scope === scope) return true;
      if (scope === 'own' && directPermission.scope === 'team') return true;
    }

    // Admin role has all permissions
    if (userPermissions.roles.includes('admin')) {
      return true;
    }

    return false;
  }

  /**
   * Check if user can access resource
   */
  static canAccess(
    userPermissions: UserPermissions,
    resource: string,
    resourceOwnerId?: string,
    resourceTeamId?: string
  ): boolean {
    // Admin can access everything
    if (userPermissions.roles.includes('admin')) {
      return true;
    }

    // Check if user owns resource
    if (resourceOwnerId && resourceOwnerId === userPermissions.userId) {
      return this.hasPermission(userPermissions, resource, 'read', 'own');
    }

    // Check team access
    if (resourceTeamId) {
      // In real implementation, check if user is in the team
      return this.hasPermission(userPermissions, resource, 'read', 'team');
    }

    // Check global access
    return this.hasPermission(userPermissions, resource, 'read', '*');
  }

  /**
   * Filter resources by permissions
   */
  static filterByPermissions<T extends { id: string; ownerId?: string; teamId?: string }>(
    userPermissions: UserPermissions,
    resources: T[],
    resourceType: string
  ): T[] {
    return resources.filter(resource =>
      this.canAccess(userPermissions, resourceType, resource.ownerId, resource.teamId)
    );
  }
}
