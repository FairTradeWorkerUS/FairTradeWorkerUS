/**
 * Payment Receipt Component
 * Generate and display payment receipts with professional formatting
 */

import { Download, Printer, Envelope, Copy, CheckCircle } from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface PaymentReceiptProps {
  paymentId: string;
  jobTitle: string;
  amount: number;
  paymentMethod: string;
  transactionDate: Date;
  contractorName?: string;
  homeownerName?: string;
  jobId?: string;
  onPrint?: () => void;
  onEmail?: () => void;
  onDownload?: () => void;
}

export function PaymentReceipt({
  paymentId,
  jobTitle,
  amount,
  paymentMethod,
  transactionDate,
  contractorName,
  homeownerName,
  jobId,
  onPrint,
  onEmail,
  onDownload,
}: PaymentReceiptProps) {
  const handlePrint = () => {
    const printContent = document.getElementById('receipt-content');
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Popup blocked. Please allow popups to print.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payment Receipt - ${paymentId}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              padding-bottom: 20px;
              border-bottom: 2px solid #000;
            }
            .receipt-details {
              margin: 20px 0;
            }
            .receipt-details table {
              width: 100%;
              border-collapse: collapse;
            }
            .receipt-details td {
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .receipt-details td:first-child {
              font-weight: bold;
              width: 40%;
            }
            .total {
              font-size: 24px;
              font-weight: bold;
              text-align: center;
              margin: 30px 0;
              padding: 20px;
              background: #f5f5f5;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 2px solid #000;
              text-align: center;
              color: #666;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
    onPrint?.();
  };

  const handleDownload = () => {
    const receiptContent = {
      receiptId: paymentId,
      transactionDate: transactionDate.toISOString(),
      jobTitle,
      amount,
      paymentMethod,
      contractorName,
      homeownerName,
      jobId,
    };

    const blob = new Blob([JSON.stringify(receiptContent, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `receipt-${paymentId}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Receipt downloaded');
    onDownload?.();
  };

  const handleCopy = async () => {
    const receiptText = `
Payment Receipt
Receipt ID: ${paymentId}
Date: ${transactionDate.toLocaleDateString()}
Job: ${jobTitle}
Amount: $${amount.toLocaleString()}
Payment Method: ${paymentMethod}
${contractorName ? `Contractor: ${contractorName}` : ''}
${homeownerName ? `Homeowner: ${homeownerName}` : ''}
${jobId ? `Job ID: ${jobId}` : ''}
    `.trim();

    await navigator.clipboard.writeText(receiptText);
    toast.success('Receipt copied to clipboard');
  };

  return (
    <Card id="receipt-content" className="p-8 max-w-2xl mx-auto">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 border-b-2 border-border pb-6">
          <h2 className="text-3xl font-bold">Payment Receipt</h2>
          <p className="text-muted-foreground">FairTradeWorker</p>
          <Badge variant="outline" className="mt-2">
            <CheckCircle className="w-3 h-3 mr-1" />
            Payment Successful
          </Badge>
        </div>

        {/* Receipt Details */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Receipt ID</p>
              <p className="font-mono font-semibold">{paymentId}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Transaction Date</p>
              <p className="font-semibold">{transactionDate.toLocaleDateString()}</p>
              <p className="text-sm text-muted-foreground">{transactionDate.toLocaleTimeString()}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm text-muted-foreground mb-1">Job Title</p>
            <p className="font-semibold text-lg">{jobTitle}</p>
          </div>

          {jobId && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Job ID</p>
              <p className="font-mono text-sm">{jobId}</p>
            </div>
          )}

          {contractorName && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Contractor</p>
              <p className="font-semibold">{contractorName}</p>
            </div>
          )}

          {homeownerName && (
            <div>
              <p className="text-sm text-muted-foreground mb-1">Homeowner</p>
              <p className="font-semibold">{homeownerName}</p>
            </div>
          )}

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="font-semibold">{paymentMethod}</span>
            </div>
            <div className="flex justify-between text-lg">
              <span className="font-semibold">Total Amount</span>
              <span className="font-bold text-2xl">${amount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-border text-center text-sm text-muted-foreground">
          <p>Thank you for using FairTradeWorker</p>
          <p className="mt-1">This is a receipt for your records. Keep it for your records.</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-center pt-4">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button variant="outline" onClick={handleCopy}>
            <Copy className="w-4 h-4 mr-2" />
            Copy
          </Button>
          {onEmail && (
            <Button variant="outline" onClick={onEmail}>
              <Envelope className="w-4 h-4 mr-2" />
              Email
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
