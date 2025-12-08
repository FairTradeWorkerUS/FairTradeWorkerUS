// API - Template Rendering Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Render templates with context

import { NextRequest, NextResponse } from 'next/server';
import { TemplateEngine } from '@/lib/templating/template-engine';

const templateEngine = new TemplateEngine();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { template, context } = body;

    if (!template) {
      return NextResponse.json(
        { error: 'Template is required' },
        { status: 400 }
      );
    }

    const rendered = templateEngine.render(template, context || {});

    return NextResponse.json({
      rendered,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
