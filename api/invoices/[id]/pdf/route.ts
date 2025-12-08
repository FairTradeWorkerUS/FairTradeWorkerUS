// CRM-Forged C03: Invoice PDF with tax version tracking
// Re-render PDF if tax_version ≠ current to prevent stale tax rates

import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/api/lib/db';

const CURRENT_TAX_VERSION = '2025-01-01'; // Update when tax laws change

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Fetch invoice with tax version
    const { data: invoice, error } = await supabaseAdmin!
      .from('invoices')
      .select('*, tax_version, tax_rate, total_cents, subtotal_cents')
      .eq('id', params.id)
      .single();

    if (error || !invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      );
    }

    // CRM-Forged C03: Check if tax version is stale
    const isTaxStale = invoice.tax_version !== CURRENT_TAX_VERSION;

    if (isTaxStale) {
      // Re-calculate tax with current rate (synchronous re-render)
      const currentTaxRate = await getCurrentTaxRate(); // Fetch from edge config or DB
      
      // Recalculate totals
      const newTaxCents = Math.round(invoice.subtotal_cents * currentTaxRate / 100);
      const newTotalCents = invoice.subtotal_cents + newTaxCents;

      // Update invoice with new tax
      await supabaseAdmin!
        .from('invoices')
        .update({
          tax_rate: currentTaxRate,
          tax_version: CURRENT_TAX_VERSION,
          tax_cents: newTaxCents,
          total_cents: newTotalCents,
        })
        .eq('id', params.id);

      // Use updated values for PDF
      invoice.tax_rate = currentTaxRate;
      invoice.tax_cents = newTaxCents;
      invoice.total_cents = newTotalCents;
      invoice.tax_version = CURRENT_TAX_VERSION;
    }

    // Generate PDF (use library like pdfkit, jspdf, or react-pdf)
    const pdfBuffer = await generateInvoicePDF(invoice);

    // Cache PDF for 1 hour (unless tax version changes again)
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${invoice.invoice_number}.pdf"`,
        'Cache-Control': 'public, max-age=3600', // 1 hour cache
        'X-Tax-Version': invoice.tax_version,
        'X-PDF-Regenerated': isTaxStale ? 'true' : 'false',
      },
    });
  } catch (error: any) {
    console.error('Invoice PDF generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}

/**
 * Get current tax rate from edge config or database
 */
async function getCurrentTaxRate(): Promise<number> {
  // In production, fetch from Vercel Edge Config or tax_rates table
  // For now, return default
  return 8.25; // Default 8.25%
}

/**
 * Generate PDF from invoice data
 * TODO: Implement with pdfkit or react-pdf/renderer
 */
async function generateInvoicePDF(invoice: any): Promise<Buffer> {
  // Placeholder - in production use:
  // - @react-pdf/renderer for React
  // - pdfkit for Node.js
  // - puppeteer for HTML-to-PDF
  
  // For now, return empty buffer
  // In production:
  // const { Document, Page, Text, View, StyleSheet } = require('@react-pdf/renderer');
  // ... generate PDF ...
  
  return Buffer.from('PDF placeholder');
}
