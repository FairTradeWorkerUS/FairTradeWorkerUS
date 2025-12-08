// API - Cron Validation Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Validate cron expressions

import { NextRequest, NextResponse } from 'next/server';
import { CronParser } from '@/lib/scheduling/cron-parser';

const cronParser = new CronParser();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { expression } = body;

    if (!expression) {
      return NextResponse.json(
        { error: 'Cron expression is required' },
        { status: 400 }
      );
    }

    const validation = cronParser.validate(expression);

    if (validation.valid) {
      const parsed = cronParser.parse(expression);
      const nextExecution = cronParser.getNextExecution(parsed);

      return NextResponse.json({
        valid: true,
        parsed,
        nextExecution: nextExecution.toISOString(),
      });
    }

    return NextResponse.json({
      valid: false,
      errors: validation.errors,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
