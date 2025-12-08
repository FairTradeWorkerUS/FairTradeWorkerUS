// API - Permission Check Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Check user permissions

import { NextRequest, NextResponse } from 'next/server';
import { PermissionChecker } from '@/lib/permissions/permission-checker';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, roles, permissions, resource, action, scope } = body;

    if (!userId || !resource || !action) {
      return NextResponse.json(
        { error: 'userId, resource, and action are required' },
        { status: 400 }
      );
    }

    const userPermissions = {
      userId,
      roles: roles || [],
      permissions: permissions || [],
    };

    const hasPermission = PermissionChecker.hasPermission(
      userPermissions,
      resource,
      action,
      scope
    );

    return NextResponse.json({
      hasPermission,
      userId,
      resource,
      action,
      scope,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
