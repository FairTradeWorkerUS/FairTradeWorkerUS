// API - Config Get Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Get configuration values

import { NextRequest, NextResponse } from 'next/server';
import { ConfigManager } from '@/lib/config/config-manager';

const configManager = new ConfigManager();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      return NextResponse.json({
        config: configManager.getAll(),
      });
    }

    const value = configManager.get(key);
    if (value === undefined) {
      return NextResponse.json(
        { error: 'Config key not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      key,
      value,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
