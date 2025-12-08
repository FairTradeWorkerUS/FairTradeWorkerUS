// API - Workflow Execution Endpoint
// v2.2.0-400K-CRUISE-CONTROL

import { NextRequest, NextResponse } from 'next/server';
import { WorkflowEngine } from '@/lib/workflow/workflow-engine';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(request: NextRequest) {
  try {
    const { workflowId, context } = await request.json();

    // Fetch workflow
    const { data: workflow, error } = await supabase
      .from('workflows')
      .select('*')
      .eq('id', workflowId)
      .single();

    if (error || !workflow) {
      return NextResponse.json(
        { error: 'Workflow not found' },
        { status: 404 }
      );
    }

    // Validate workflow
    const engine = new WorkflowEngine();
    const validation = engine.validate(workflow);

    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Invalid workflow', details: validation.errors },
        { status: 400 }
      );
    }

    // Execute workflow
    const result = await engine.execute(workflow, context || {});

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
