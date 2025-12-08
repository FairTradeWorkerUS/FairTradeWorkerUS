// API - Data Export Endpoint
// v2.2.0-400K-CRUISE-CONTROL

import { NextRequest, NextResponse } from 'next/server';
import { DataExporter } from '@/lib/export/data-exporter';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_ANON_KEY || ''
);

export async function POST(request: NextRequest) {
  try {
    const { entityType, format, filters, options } = await request.json();

    // Query entities
    let query = supabase.from(entityType).select('*');

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        query = query.eq(key, value);
      }
    }

    const { data: entities, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    // Export data
    const exporter = new DataExporter();
    const exported = await exporter.export(entities || [], format, options);

    // Return file or data
    if (exported instanceof Blob) {
      return new NextResponse(exported, {
        headers: {
          'Content-Type': exported.type,
          'Content-Disposition': `attachment; filename="export.${format.toLowerCase()}"`,
        },
      });
    }

    return NextResponse.json({ data: exported });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
