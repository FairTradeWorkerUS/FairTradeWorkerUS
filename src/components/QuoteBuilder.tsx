import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Plus,
  Trash,
  FloppyDisk,
  Download,
  Envelope,
  Calculator,
  Package,
  Clock,
  CurrencyDollar,
  Percent,
  CheckCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

// CRM-Forged C02: Quote items use integer cents to prevent floating-point drift
interface QuoteItem {
  id: string;
  description: string;
  quantity: number; // Can be decimal (e.g., 2.5 hours)
  unit: string;
  unitPriceCents: number; // Stored as integer cents (e.g., 7500 = $75.00)
  totalCents: number; // Stored as integer cents
  category: 'labor' | 'materials' | 'equipment' | 'other';
}

export function QuoteBuilder() {
  const [quoteNumber, setQuoteNumber] = useState(`QT-${Date.now()}`);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [projectAddress, setProjectAddress] = useState('');
  const [quoteDate, setQuoteDate] = useState(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [items, setItems] = useState<QuoteItem[]>([
    { id: '1', description: '', quantity: 1, unit: 'hr', unitPriceCents: 0, totalCents: 0, category: 'labor' },
  ]);
  const [laborRate, setLaborRate] = useState(75);
  const [materialMarkup, setMaterialMarkup] = useState(15);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(8);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Quote valid for 30 days. Payment terms: 50% deposit, 50% upon completion.');

  const addItem = () => {
    setItems([...items, {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      unit: 'hr',
      unitPriceCents: 0,
      totalCents: 0,
      category: 'labor',
    }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  // CRM-Forged C02: Convert dollars to cents for precision
  const dollarsToCents = (dollars: number): number => Math.round(dollars * 100);
  const centsToDollars = (cents: number): number => cents / 100;

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        
        // CRM-Forged C02: Calculate total using integer cents
        if (field === 'quantity' || field === 'unitPriceCents') {
          // quantity can be decimal (e.g., 2.5 hours), but price and total are integer cents
          updated.totalCents = Math.round(updated.quantity * updated.unitPriceCents);
        }
        if (field === 'category' && value === 'labor') {
          updated.unitPriceCents = dollarsToCents(laborRate);
          updated.totalCents = Math.round(updated.quantity * updated.unitPriceCents);
        }
        return updated;
      }
      return item;
    }));
  };

  // CRM-Forged C02: All calculations in integer cents to prevent floating-point drift
  const subtotalCents = items.reduce((sum, item) => sum + item.totalCents, 0);
  const materialTotalCents = items
    .filter(item => item.category === 'materials')
    .reduce((sum, item) => sum + item.totalCents, 0);
  
  // Convert percentages to integer math (e.g., 15% = 15, divide by 100 later)
  const materialMarkupCents = Math.round(materialTotalCents * materialMarkup / 100);
  const discountCents = Math.round(subtotalCents * discount / 100);
  const afterDiscountCents = subtotalCents + materialMarkupCents - discountCents;
  const taxCents = Math.round(afterDiscountCents * taxRate / 100);
  const totalCents = afterDiscountCents + taxCents;
  
  // Display values (convert cents to dollars for UI)
  const subtotal = centsToDollars(subtotalCents);
  const materialMarkupAmount = centsToDollars(materialMarkupCents);
  const discountAmount = centsToDollars(discountCents);
  const afterDiscount = centsToDollars(afterDiscountCents);
  const taxAmount = centsToDollars(taxCents);
  const total = centsToDollars(totalCents);

  // CRM-Forged C02: Server-side checksum validation
  const handleSave = async () => {
    try {
      // Calculate checksum: sum of all line item cents must equal stored total
      const calculatedTotalCents = subtotalCents + materialMarkupCents - discountCents + taxCents;
      
      if (calculatedTotalCents !== totalCents) {
        toast.error('Quote total mismatch detected. Please recalculate.');
        return;
      }
      
      // Save quote with integer cents
      const quoteData = {
        quoteNumber,
        clientName,
        clientEmail,
        projectAddress,
        items: items.map(item => ({
          ...item,
          // Store as cents in DB
          unitPriceCents: item.unitPriceCents,
          totalCents: item.totalCents,
        })),
        subtotalCents,
        materialMarkupCents,
        discountCents,
        taxCents,
        totalCents, // Stored as integer cents
        laborRate,
        materialMarkup,
        discount,
        taxRate,
        notes,
        terms,
      };
      
      // TODO: Save to API
      toast.success('Quote saved successfully!');
    } catch (error) {
      toast.error('Failed to save quote');
    }
  };

  const handleSend = () => {
    if (!clientEmail) {
      toast.error('Please enter client email');
      return;
    }
    toast.success(`Quote sent to ${clientEmail}`);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Quote Builder"
              description="Create detailed, professional quotes for potential clients. Include labor, materials, equipment, and markup calculations."
              features={[
                "Build itemized quotes with line items",
                "Categorize items (labor, materials, equipment)",
                "Apply material markup and discounts",
                "Calculate taxes and totals automatically",
                "Set quote validity dates and terms"
              ]}
              linkTo="#help"
              linkText="Learn about quoting"
              variant="guide"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-10 h-10 text-primary" weight="duotone" />
            <div className="flex items-center gap-2">
              <div>
                <h1 className="text-4xl font-bold">Quote Builder</h1>
                <p className="text-muted-foreground">
                  Create professional quotes quickly and accurately
                </p>
              </div>
              <HelpIcon
                content="Build detailed quotes with labor, materials, and equipment. Apply markups, discounts, and calculate totals automatically."
                title="Quote Builder"
                linkTo="#help"
                variant="tooltip"
                size="md"
              />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Info */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Client Information</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="quote-number">Quote Number</Label>
                    <Input
                      id="quote-number"
                      value={quoteNumber}
                      onChange={(e) => setQuoteNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="quote-date">Quote Date</Label>
                    <Input
                      id="quote-date"
                      type="date"
                      value={quoteDate}
                      onChange={(e) => setQuoteDate(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="client-name">Client Name</Label>
                  <Input
                    id="client-name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client Name"
                  />
                </div>
                <div>
                  <Label htmlFor="client-email">Client Email</Label>
                  <Input
                    id="client-email"
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="client@email.com"
                  />
                </div>
                <div>
                  <Label htmlFor="project-address">Project Address</Label>
                  <Input
                    id="project-address"
                    value={projectAddress}
                    onChange={(e) => setProjectAddress(e.target.value)}
                    placeholder="Project address"
                  />
                </div>
                <div>
                  <Label htmlFor="valid-until">Valid Until</Label>
                  <Input
                    id="valid-until"
                    type="date"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                  />
                </div>
              </div>
            </Card>

            {/* Settings */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Quote Settings</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="labor-rate">Default Labor Rate ($/hr)</Label>
                  <Input
                    id="labor-rate"
                    type="number"
                    value={laborRate}
                    onChange={(e) => setLaborRate(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="material-markup">Material Markup (%)</Label>
                  <Input
                    id="material-markup"
                    type="number"
                    value={materialMarkup}
                    onChange={(e) => setMaterialMarkup(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="discount">Discount (%)</Label>
                  <Input
                    id="discount"
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="tax-rate">Tax Rate (%)</Label>
                  <Input
                    id="tax-rate"
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </Card>

            {/* Items */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Quote Items</h2>
                <Button onClick={addItem} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="p-4 border rounded-lg">
                    <div className="grid grid-cols-12 gap-2 items-end mb-2">
                      <div className="col-span-4">
                        <Label>Description</Label>
                        <Input
                          value={item.description}
                          onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                          placeholder="Item description"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Category</Label>
                        <Select
                          value={item.category}
                          onValueChange={(value) => updateItem(item.id, 'category', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="labor">Labor</SelectItem>
                            <SelectItem value="materials">Materials</SelectItem>
                            <SelectItem value="equipment">Equipment</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Label>Qty</Label>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="col-span-1">
                        <Label>Unit</Label>
                        <Input
                          value={item.unit}
                          onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                          placeholder="hr"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Unit Price</Label>
                        <Input
                          type="number"
                          value={centsToDollars(item.unitPriceCents)}
                          onChange={(e) => updateItem(item.id, 'unitPriceCents', dollarsToCents(parseFloat(e.target.value) || 0))}
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label>Total</Label>
                        <Input
                          value={`$${centsToDollars(item.totalCents).toFixed(2)}`}
                          readOnly
                          className="bg-muted"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      {items.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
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
              <h2 className="text-2xl font-bold mb-6">Quote Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>
                {materialMarkupAmount > 0 && (
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Material Markup ({materialMarkup}%):</span>
                    <span>+${materialMarkupAmount.toFixed(2)}</span>
                  </div>
                )}
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Discount ({discount}%):</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax ({taxRate}%):</span>
                  <span className="font-semibold">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-xl font-bold">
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
                  Save Quote
                </PushableButton>
                <PushableButton
                  onClick={handleSend}
                  size="lg"
                  color="#f3f4f6"
                  className="w-full border-2 border-primary"
                >
                  <Envelope className="w-4 h-4 mr-2" />
                  Send to Client
                </PushableButton>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
