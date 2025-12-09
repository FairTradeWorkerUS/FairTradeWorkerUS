// API - Config Set Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Set configuration values

import { NextRequest, NextResponse } from 'next/server';
import { ConfigManager } from '@/lib/config/config-manager';

const configManager = new ConfigManager();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, value } = body;

    if (!key) {
      return NextResponse.json(
        { error: 'key is required' },
        { status: 400 }
      );
    }

    configManager.set(key, value);

    return NextResponse.json({
      success: true,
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
