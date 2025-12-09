// API - Data Import Endpoint
// v2.2.0-400K-CRUISE-CONTROL

import { NextRequest, NextResponse } from 'next/server';
import { DataImporter } from '@/lib/import/data-importer';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const entityType = formData.get('entityType') as string;
    const format = formData.get('format') as string;
    const options = formData.get('options') ? JSON.parse(formData.get('options') as string) : {};

    if (!file || !entityType || !format) {
      return NextResponse.json(
        { error: 'Missing required fields: file, entityType, format' },
        { status: 400 }
      );
    }

    // Read file
    const fileText = await file.text();

    // Import data
    const importer = new DataImporter();
    // For CSV, JSON, XML formats, pass fileText (string)
    // For EXCEL format, pass file (File object)
    const entities = await importer.import(
      format === 'EXCEL' ? file : fileText,
      format as any,
      options
    );

    // Validate and insert entities
    const results: Array<{ entity: any; error?: string; success?: boolean }> = [];
    for (const entity of entities) {
      const { data, error } = await supabase
        .from(entityType)
        .insert(entity)
        .select()
        .single();

      if (error) {
        results.push({ entity, error: error.message });
      } else {
        results.push({ entity: data, success: true });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const errorCount = results.filter(r => !r.success).length;

    return NextResponse.json({
      imported: successCount,
      errors: errorCount,
      results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
