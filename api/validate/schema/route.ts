// API - Schema Validation Endpoint
// v2.2.0-400K-CRUISE-CONTROL
// Validate data against schemas

import { NextRequest, NextResponse } from 'next/server';
import { SchemaValidator } from '@/lib/validation/schema-validator';

const validator = new SchemaValidator();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { schemaName, data, schema } = body;

    if (schema) {
      // Register schema on the fly
      const schemaId = schemaName || `schema_${Date.now()}`;
      validator.registerSchema(schemaId, schema);
      const result = validator.validate(schemaId, data);
      return NextResponse.json(result);
    }

    if (!schemaName) {
      return NextResponse.json(
        { error: 'Schema name or schema is required' },
        { status: 400 }
      );
    }

    const result = validator.validate(schemaName, data);

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
