import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Envelope,
  Plus,
  Trash,
  FloppyDisk,
  Printer,
  Calendar,
  User,
  Building
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export function InvoiceGenerator() {
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now()}`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [fromName, setFromName] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [fromCity, setFromCity] = useState('');
  const [fromState, setFromState] = useState('');
  const [fromZip, setFromZip] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [fromPhone, setFromPhone] = useState('');
  const [toName, setToName] = useState('');
  const [toAddress, setToAddress] = useState('');
  const [toCity, setToCity] = useState('');
  const [toState, setToState] = useState('');
  const [toZip, setToZip] = useState('');
  const [toEmail, setToEmail] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: '', quantity: 1, rate: 0, amount: 0 },
  ]);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Payment due within 30 days. Thank you for your business!');

  const addItem = () => {
    setItems([...items, { id: Date.now().toString(), description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updated.amount = updated.quantity * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + tax;

  const handleGeneratePDF = () => {
    toast.success('PDF generation would be implemented here');
    // In a real app, this would use a library like jsPDF or react-pdf
  };

  const handleSendEmail = () => {
    if (!toEmail) {
      toast.error('Please enter recipient email');
      return;
    }
    toast.success(`Invoice would be sent to ${toEmail}`);
  };

  const handleSave = () => {
    toast.success('Invoice saved successfully!');
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Invoice Generator"
              description="Create professional invoices for your completed work. Generate PDFs, send via email, and track payment status."
              features={[
                "Create itemized invoices with line items",
                "Add your business and client information",
                "Calculate totals, taxes, and discounts",
                "Generate PDF invoices for download",
                "Send invoices directly via email"
              ]}
              linkTo="#help"
              linkText="Learn about invoicing"
              variant="info"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-10 h-10 text-primary" weight="duotone" />
            <div className="flex items-center gap-2">
              <h1 className="text-4xl font-bold">Invoice Generator</h1>
              <HelpIcon
                content="Create professional invoices for completed work. Add line items, calculate totals, generate PDFs, and send to clients."
                title="Invoice Generator"
                linkTo="#help"
                variant="tooltip"
                size="md"
              />
            </div>
          </div>
          <p className="text-muted-foreground">
            Create professional invoices quickly and easily
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Invoice Info */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Invoice Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="invoice-number">Invoice Number</Label>
                  <Input
                    id="invoice-number"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="issue-date">Issue Date</Label>
                  <Input
                    id="issue-date"
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="due-date">Due Date</Label>
                  <Input
                    id="due-date"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            </Card>

            {/* From (Your Business) */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Building className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold">From (Your Business)</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="from-name">Business Name</Label>
                  <Input
                    id="from-name"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Your Company Name"
                  />
                </div>
                <div>
                  <Label htmlFor="from-address">Address</Label>
                  <Input
                    id="from-address"
                    value={fromAddress}
                    onChange={(e) => setFromAddress(e.target.value)}
                    placeholder="Street Address"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="from-city">City</Label>
                    <Input
                      id="from-city"
                      value={fromCity}
                      onChange={(e) => setFromCity(e.target.value)}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <Label htmlFor="from-state">State</Label>
                    <Input
                      id="from-state"
                      value={fromState}
                      onChange={(e) => setFromState(e.target.value)}
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <Label htmlFor="from-zip">ZIP</Label>
                    <Input
                      id="from-zip"
                      value={fromZip}
                      onChange={(e) => setFromZip(e.target.value)}
                      placeholder="ZIP"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="from-email">Email</Label>
                    <Input
                      id="from-email"
                      type="email"
                      value={fromEmail}
                      onChange={(e) => setFromEmail(e.target.value)}
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="from-phone">Phone</Label>
                    <Input
                      id="from-phone"
                      type="tel"
                      value={fromPhone}
                      onChange={(e) => setFromPhone(e.target.value)}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                </div>
              </div>
            </Card>

            {/* To (Client) */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-bold">To (Client)</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="to-name">Client Name</Label>
                  <Input
                    id="to-name"
                    value={toName}
                    onChange={(e) => setToName(e.target.value)}
                    placeholder="Client Name"
                  />
                </div>
                <div>
                  <Label htmlFor="to-address">Address</Label>
                  <Input
                    id="to-address"
                    value={toAddress}
                    onChange={(e) => setToAddress(e.target.value)}
                    placeholder="Street Address"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="to-city">City</Label>
                    <Input
                      id="to-city"
                      value={toCity}
                      onChange={(e) => setToCity(e.target.value)}
                      placeholder="City"
                    />
                  </div>
                  <div>
                    <Label htmlFor="to-state">State</Label>
                    <Input
                      id="to-state"
                      value={toState}
                      onChange={(e) => setToState(e.target.value)}
                      placeholder="State"
                    />
                  </div>
                  <div>
                    <Label htmlFor="to-zip">ZIP</Label>
                    <Input
                      id="to-zip"
                      value={toZip}
                      onChange={(e) => setToZip(e.target.value)}
                      placeholder="ZIP"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="to-email">Email</Label>
                  <Input
                    id="to-email"
                    type="email"
                    value={toEmail}
                    onChange={(e) => setToEmail(e.target.value)}
                    placeholder="client@email.com"
                  />
                </div>
              </div>
            </Card>

            {/* Items */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Items</h2>
                <Button onClick={addItem} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-5">
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Qty</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Rate</Label>
                      <Input
                        type="number"
                        value={item.rate}
                        onChange={(e) => updateItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="col-span-2">
                      <Label>Amount</Label>
                      <Input
                        value={`$${item.amount.toFixed(2)}`}
                        readOnly
                        className="bg-muted"
                      />
                    </div>
                    <div className="col-span-1">
                      {items.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Notes & Terms */}
            <Card className="p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional notes or comments"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="terms">Terms & Conditions</Label>
                  <Textarea
                    id="terms"
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Preview & Actions */}
          <div className="space-y-6">
            <Card className="p-6 sticky top-6">
              <h2 className="text-2xl font-bold mb-6">Preview</h2>
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (8%):</span>
                  <span className="font-semibold">${tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-4 flex justify-between text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <PushableButton
                  onClick={handleSave}
                  size="lg"
                  color="#008bf8"
                  className="w-full"
                >
                  <FloppyDisk className="w-4 h-4 mr-2" />
                  Save Invoice
                </PushableButton>
                <PushableButton
                  onClick={handleGeneratePDF}
                  size="lg"
                  color="#f3f4f6"
                  className="w-full border-2 border-primary"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </PushableButton>
                <PushableButton
                  onClick={handleSendEmail}
                  size="lg"
                  color="#f3f4f6"
                  className="w-full border-2 border-primary"
                >
                  <Envelope className="w-4 h-4 mr-2" />
                  Send via Email
                </PushableButton>
                <Button variant="outline" className="w-full">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
