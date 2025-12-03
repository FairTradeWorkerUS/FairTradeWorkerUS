/**
 * PDF Generation for Job Scopes
 * Creates professional, glassmorphism-styled PDFs from scope JSON
 */

import { PDFDocument, rgb, StandardFonts, PDFFont } from 'pdf-lib';
import type { JobScope } from './video-ai-analysis';

/**
 * Generate a professional PDF from job scope
 */
export async function generateScopePDF(
  scope: JobScope,
  category: string,
  jobId?: string,
  homeownerName?: string
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const helvetica = await pdf.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const helveticaOblique = await pdf.embedFont(StandardFonts.HelveticaOblique);

  let page = pdf.addPage([612, 792]); // US Letter size
  const margin = 50;
  let yPosition = 742;

  // Header
  page.drawText('FairTradeWorker', {
    x: margin,
    y: yPosition,
    size: 24,
    font: helveticaBold,
    color: rgb(0.2, 0.2, 0.2),
  });

  yPosition -= 30;
  page.drawText(`Job Scope: ${category}`, {
    x: margin,
    y: yPosition,
    size: 16,
    font: helveticaBold,
    color: rgb(0.3, 0.3, 0.3),
  });

  if (jobId) {
    yPosition -= 20;
    page.drawText(`Job ID: ${jobId}`, {
      x: margin,
      y: yPosition,
      size: 10,
      font: helvetica,
      color: rgb(0.5, 0.5, 0.5),
    });
  }

  if (homeownerName) {
    yPosition -= 15;
    page.drawText(`Homeowner: ${homeownerName}`, {
      x: margin,
      y: yPosition,
      size: 10,
      font: helvetica,
      color: rgb(0.5, 0.5, 0.5),
    });
  }

  yPosition -= 30;

  // Summary box (glassmorphism style: light gray background with border)
  const summaryBoxHeight = Math.min(80, scope.summary.length / 3 + 40);
  page.drawRectangle({
    x: margin - 5,
    y: yPosition - summaryBoxHeight,
    width: 522,
    height: summaryBoxHeight,
    color: rgb(0.96, 0.96, 0.98), // Light gray background
    borderColor: rgb(0.9, 0.9, 0.9),
    borderWidth: 1,
  });

  // Wrap summary text
  const summaryLines = wrapText(scope.summary, 500, helvetica, 11);
  let summaryY = yPosition - 20;
  for (const line of summaryLines.slice(0, 4)) {
    page.drawText(line, {
      x: margin + 5,
      y: summaryY,
      size: 11,
      font: helvetica,
      color: rgb(0.2, 0.2, 0.2),
    });
    summaryY -= 15;
  }

  yPosition -= summaryBoxHeight + 20;

  // Tasks section
  page.drawText('Tasks & Materials', {
    x: margin,
    y: yPosition,
    size: 14,
    font: helveticaBold,
    color: rgb(0.2, 0.2, 0.2),
  });

  yPosition -= 25;

  for (const task of scope.tasks) {
    // Task header
    page.drawText(`• ${task.name}`, {
      x: margin + 10,
      y: yPosition,
      size: 12,
      font: helveticaBold,
      color: rgb(0.2, 0.2, 0.2),
    });

    yPosition -= 18;
    page.drawText(`  Estimated Hours: ${task.estimated_hours}`, {
      x: margin + 20,
      y: yPosition,
      size: 10,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Materials
    if (task.materials && task.materials.length > 0) {
      yPosition -= 15;
      for (const material of task.materials) {
        const materialText = `  - ${material.item}: ${material.quantity} ${material.unit} @ $${material.estimated_cost.toFixed(2)}`;
        page.drawText(materialText, {
          x: margin + 20,
          y: yPosition,
          size: 9,
          font: helvetica,
          color: rgb(0.5, 0.5, 0.5),
        });
        yPosition -= 12;
      }
    }

    yPosition -= 10;

    // Check if we need a new page
    if (yPosition < 100) {
      page = pdf.addPage([612, 792]);
      yPosition = 742;
    }
  }

  yPosition -= 20;

  // Cost breakdown box
  const costBoxY = yPosition - 120;
  page.drawRectangle({
    x: margin - 5,
    y: costBoxY,
    width: 522,
    height: 120,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 1.5,
  });

  let costY = yPosition - 20;

  // Labor
  page.drawText('Labor:', {
    x: margin + 10,
    y: costY,
    size: 12,
    font: helveticaBold,
    color: rgb(0.2, 0.2, 0.2),
  });
  costY -= 18;
  page.drawText(
    `${scope.labor.estimated_hours} hours @ $${scope.labor.hourly_rate_range.low}-$${scope.labor.hourly_rate_range.high}/hr`,
    {
      x: margin + 20,
      y: costY,
      size: 10,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    },
  );
  costY -= 15;
  page.drawText(
    `Range: $${scope.labor_total_range.low} - $${scope.labor_total_range.high}`,
    {
      x: margin + 20,
      y: costY,
      size: 10,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    },
  );

  costY -= 25;

  // Materials
  page.drawText('Materials:', {
    x: margin + 10,
    y: costY,
    size: 12,
    font: helveticaBold,
    color: rgb(0.2, 0.2, 0.2),
  });
  costY -= 18;
  page.drawText(`Total: $${scope.materials_total.toFixed(2)}`, {
    x: margin + 20,
    y: costY,
    size: 10,
    font: helvetica,
    color: rgb(0.4, 0.4, 0.4),
  });

  costY -= 25;

  // Total estimate
  page.drawText('Total Estimate:', {
    x: margin + 10,
    y: costY,
    size: 14,
    font: helveticaBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  costY -= 20;
  page.drawText(
    `$${scope.total_estimate_range.low} - $${scope.total_estimate_range.high}`,
    {
      x: margin + 20,
      y: costY,
      size: 16,
      font: helveticaBold,
      color: rgb(0.2, 0.5, 0.8),
    },
  );

  // Notes section
  if (scope.notes && scope.notes.length > 0) {
    yPosition = costBoxY - 30;
    page.drawText('Notes:', {
      x: margin,
      y: yPosition,
      size: 12,
      font: helveticaBold,
      color: rgb(0.2, 0.2, 0.2),
    });

    yPosition -= 18;
    for (const note of scope.notes) {
      const noteLines = wrapText(note, 500, helvetica, 10);
      for (const line of noteLines) {
        page.drawText(`• ${line}`, {
          x: margin + 10,
          y: yPosition,
          size: 10,
          font: helvetica,
          color: rgb(0.4, 0.4, 0.4),
        });
        yPosition -= 12;
      }
    }
  }

  // Footer
  const footerY = 50;
  page.drawText(
    `Generated by FairTradeWorker on ${new Date().toLocaleDateString()}`,
    {
      x: margin,
      y: footerY,
      size: 8,
      font: helveticaOblique,
      color: rgb(0.6, 0.6, 0.6),
    },
  );

  return await pdf.save();
}

/**
 * Wrap text to fit within a width
 */
function wrapText(text: string, maxWidth: number, font: PDFFont, fontSize: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);

    if (width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Upload PDF to Supabase Storage and get signed URL
 */
export async function uploadScopePDF(
  pdfBytes: Uint8Array,
  scopeId: string,
  supabaseClient: any
): Promise<string> {
  const filename = `${scopeId}.pdf`;

  // Upload to Supabase Storage
  const { data, error } = await supabaseClient.storage
    .from('scopes')
    .upload(filename, pdfBytes, {
      contentType: 'application/pdf',
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload PDF: ${error.message}`);
  }

  // Get signed URL (expires in 1 hour)
  const { data: urlData, error: urlError } = await supabaseClient.storage
    .from('scopes')
    .createSignedUrl(filename, 3600);

  if (urlError) {
    throw new Error(`Failed to create signed URL: ${urlError.message}`);
  }

  return urlData.signedUrl;
}

