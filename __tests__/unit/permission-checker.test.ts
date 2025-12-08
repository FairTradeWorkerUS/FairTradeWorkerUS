// Tests - Unit: Permission Checker
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { PermissionChecker } from '@/lib/permissions/permission-checker';

describe('Permission Checker', () => {
  const userPermissions = {
    userId: 'user1',
    roles: ['user'],
    permissions: [
      { resource: 'accounts', action: 'read', scope: 'own' },
      { resource: 'projects', action: 'read', scope: 'team' },
      { resource: 'reports', action: 'read', scope: '*' },
    ],
  };

  it('should check permission', () => {
    expect(PermissionChecker.hasPermission(userPermissions, 'accounts', 'read', 'own')).toBe(true);
    expect(PermissionChecker.hasPermission(userPermissions, 'accounts', 'write', 'own')).toBe(false);
  });

  it('should allow admin role', () => {
    const adminPermissions = {
      userId: 'admin1',
      roles: ['admin'],
      permissions: [],
    };

    expect(PermissionChecker.hasPermission(adminPermissions, 'accounts', 'write', '*')).toBe(true);
  });

  it('should check resource access', () => {
    expect(PermissionChecker.canAccess(userPermissions, 'accounts', 'user1')).toBe(true);
    expect(PermissionChecker.canAccess(userPermissions, 'accounts', 'user2')).toBe(false);
  });

  it('should filter resources by permissions', () => {
    const resources = [
      { id: '1', ownerId: 'user1' },
      { id: '2', ownerId: 'user2' },
      { id: '3', ownerId: 'user1' },
    ];

    const filtered = PermissionChecker.filterByPermissions(
      userPermissions,
      resources,
      'accounts'
    );

    expect(filtered).toHaveLength(2);
    expect(filtered.map(r => r.id)).toEqual(['1', '3']);
  });
});
