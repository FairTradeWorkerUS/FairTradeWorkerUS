import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  CreditCard,
  Money,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  Bank,
  ChartLine,
  ShieldCheck,
  Lock,
  Lightning,
  CurrencyDollar,
  Receipt,
  Wallet,
  ArrowRight,
  Info,
  Shield,
  MapPin,
  User,
  Phone,
  House,
  Question,
} from '@phosphor-icons/react';
import { toast } from 'sonner';
import { PaymentReceipt } from './PaymentReceipt';
import { LoadingState } from './EnhancedLoadingState';

interface PaymentScreenProps {
  jobId?: string;
  amount?: number;
  jobTitle?: string;
  onPaymentComplete?: () => void;
}

export function PaymentScreen({ 
  jobId = 'demo-job-123', 
  amount = 8500, 
  jobTitle = 'Roof Repair and Replacement',
  onPaymentComplete 
}: PaymentScreenProps) {
  const [selectedOption, setSelectedOption] = useState<'full' | '3month' | '12month'>('full');
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'bank' | 'wallet'>('card');
  const [processing, setProcessing] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedWarranty, setSelectedWarranty] = useState<'basic' | 'extended' | 'premium'>('basic');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const platformFee = 20;
  const warrantyPrices = { basic: 0, extended: 239, premium: 439 };
  const warrantyPrice = warrantyPrices[selectedWarranty];
  const totalAmount = amount + warrantyPrice + platformFee;

  const financeOptions = [
    {
      id: 'full' as const,
      name: 'Full Payment',
      icon: Money,
      description: 'Pay the total amount today',
      amount: amount,
      savings: 0,
      highlight: 'Best Value',
    },
    {
      id: '3month' as const,
      name: '3 Month Installments',
      icon: Calendar,
      description: 'Split into 3 monthly payments',
      amount: (amount + (amount * 0.02)) / 3,
      totalAmount: amount + (amount * 0.02),
      fee: amount * 0.02,
      highlight: '2% Processing Fee',
    },
    {
      id: '12month' as const,
      name: '12 Month Financing',
      icon: Bank,
      description: '0% APR for qualified customers',
      amount: amount / 12,
      apr: 0,
      highlight: '0% APR',
    },
  ];

  const paymentMethods = [
    {
      id: 'card' as const,
      name: 'Credit / Debit Card',
      icon: CreditCard,
      description: 'Visa, Mastercard, Amex, Discover',
    },
    {
      id: 'bank' as const,
      name: 'Bank Transfer',
      icon: Bank,
      description: 'ACH Direct Transfer',
    },
    {
      id: 'wallet' as const,
      name: 'Digital Wallet',
      icon: Wallet,
      description: 'Apple Pay, Google Pay',
    },
  ];

  const selectedFinanceOption = financeOptions.find(o => o.id === selectedOption)!;

  const handlePayment = async () => {
    if (selectedMethod === 'card' && (!cardNumber || !cardName || !cardExpiry || !cardCvv)) {
      toast.error('Please fill in all card details');
      return;
    }

    if (!agreeToTerms) {
      toast.error('Please agree to the terms and conditions');
      return;
    }

    setProcessing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      
      const newPaymentId = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      setPaymentId(newPaymentId);
      
      toast.success('Payment processed successfully!');
      setShowReceipt(true);
      onPaymentComplete?.();
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  if (showReceipt && paymentId) {
    return (
      <PaymentReceipt
        paymentId={paymentId}
        jobTitle={jobTitle}
        amount={totalAmount}
        paymentMethod={selectedMethod === 'card' ? 'Credit Card' : selectedMethod === 'bank' ? 'Bank Transfer' : 'Digital Wallet'}
        transactionDate={new Date()}
        jobId={jobId}
        onPrint={() => {}}
        onEmail={() => toast.info('Receipt emailed successfully')}
        onDownload={() => {}}
      />
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-3xl font-bold">Complete Payment</h2>
          <p className="text-muted-foreground mt-1">{jobTitle}</p>
        </div>
        <Badge variant="secondary" className="text-2xl px-6 py-3">
          ${amount.toLocaleString()}
        </Badge>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Lightning className="w-6 h-6 text-primary" weight="fill" />
                Payment Plan
              </h3>
            <Separator className="mb-4" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {financeOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = selectedOption === option.id;

                return (
                  <motion.div
                    key={option.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.11, ease: [0.32, 0, 0.67, 0] }}
                  >
                    <Card
                      style={{ 
                        backgroundColor: isSelected ? 'var(--card)' : 'var(--card)',
                        border: isSelected ? '2px solid #008bf8' : '1px solid rgba(226, 232, 240, 0.3)',
                        cursor: 'pointer'
                      }}
                      className="p-5 transition-all duration-110 hover:shadow-md"
                      onClick={() => setSelectedOption(option.id)}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className={`p-2 rounded-lg ${isSelected ? 'bg-primary text-white' : 'bg-primary/10 text-primary'}`}>
                            <Icon className="w-6 h-6" weight="duotone" />
                          </div>
                          {isSelected && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                            >
                              <CheckCircle className="w-5 h-5 text-white" weight="fill" />
                            </motion.div>
                          )}
                        </div>

                        <div>
                          <h4 className="font-semibold mb-1">{option.name}</h4>
                          <p className="text-xs text-muted-foreground">{option.description}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-2xl font-bold">
                            ${option.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </p>
                          {option.id !== 'full' && (
                            <p className="text-xs text-muted-foreground">per payment</p>
                          )}
                        </div>

                        {option.highlight && (
                          <Badge variant={isSelected ? 'default' : 'secondary'} className="w-full justify-center">
                            {option.highlight}
                          </Badge>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Wallet className="w-6 h-6 text-primary" weight="fill" />
              Payment Method
            </h3>
            <Separator className="mb-4" />

            <Tabs value={selectedMethod} onValueChange={(v) => setSelectedMethod(v as any)} className="mb-6">
              <TabsList className="grid w-full grid-cols-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <TabsTrigger key={method.id} value={method.id} className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      <span className="hidden md:inline">{method.name.split(' ')[0]}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              <TabsContent value="card" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="card-number">Card Number</Label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3.5 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="card-number"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={(e) => {
                        const formatted = formatCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16));
                        setCardNumber(formatted);
                      }}
                      className="pl-10 h-12 text-lg font-mono"
                      maxLength={19}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="card-name">Cardholder Name</Label>
                  <Input
                    id="card-name"
                    placeholder="John Doe"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="h-12"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="card-expiry">Expiry Date</Label>
                    <Input
                      id="card-expiry"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, '');
                        if (value.length >= 2) {
                          value = value.slice(0, 2) + '/' + value.slice(2, 4);
                        }
                        setCardExpiry(value);
                      }}
                      className="h-12 font-mono"
                      maxLength={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="card-cvv">CVV</Label>
                    <Input
                      id="card-cvv"
                      placeholder="123"
                      type="password"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      className="h-12 font-mono"
                      maxLength={4}
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" weight="fill" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold">Your payment is secure</p>
                    <p className="text-xs text-blue-700 mt-1">256-bit SSL encryption • PCI DSS compliant</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="bank" className="space-y-4 mt-6">
                <div className="text-center py-8">
                  <Bank className="w-16 h-16 mx-auto mb-4 text-muted-foreground" weight="duotone" />
                  <h4 className="font-semibold mb-2">Bank Transfer Instructions</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Complete payment via ACH transfer to the account below
                  </p>
                  <Card className="p-4 text-left">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Account Name:</span>
                        <span className="font-semibold">FairTradeWorker Escrow</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Routing Number:</span>
                        <span className="font-mono font-semibold">021000021</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Account Number:</span>
                        <span className="font-mono font-semibold">****7890</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Reference:</span>
                        <span className="font-mono font-semibold">{jobId}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="wallet" className="space-y-4 mt-6">
                <div className="text-center py-8">
                  <Wallet className="w-16 h-16 mx-auto mb-4 text-muted-foreground" weight="duotone" />
                  <h4 className="font-semibold mb-2">Digital Wallet Payment</h4>
                  <p className="text-sm text-muted-foreground mb-6">
                    Choose your preferred digital wallet to complete payment
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" className="h-16 text-base" onClick={() => toast.info('Apple Pay integration coming soon')}>
                      <img src="https://upload.wikimedia.org/wikipedia/commons/b/b0/Apple_Pay_logo.svg" alt="Apple Pay" className="h-8" />
                    </Button>
                    <Button variant="outline" className="h-16 text-base" onClick={() => toast.info('Google Pay integration coming soon')}>
                      <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="Google Pay" className="h-8" />
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <House className="w-6 h-6 text-primary" weight="fill" />
              Job Details
            </h3>
            <Separator className="mb-4" />

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-muted-foreground" weight="duotone" />
                <div>
                  <p className="text-xs text-muted-foreground">Service Address</p>
                  <p className="font-semibold">123 Main St, Austin, TX 78701</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-muted-foreground" weight="duotone" />
                <div>
                  <p className="text-xs text-muted-foreground">Contractor</p>
                  <p className="font-semibold">Elite Roofing Solutions</p>
                  <Badge variant="outline" className="mt-1 text-xs">
                    <CheckCircle className="w-3 h-3 mr-1" weight="fill" />
                    Verified
                  </Badge>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" weight="duotone" />
                <div>
                  <p className="text-xs text-muted-foreground">Estimated Start</p>
                  <p className="font-semibold">Within 3-5 business days</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-muted-foreground" weight="duotone" />
                <div>
                  <p className="text-xs text-muted-foreground">Project Duration</p>
                  <p className="font-semibold">3-4 days</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Enhanced Payment Draw Schedule Examples */}
          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ChartLine className="w-6 h-6 text-primary" weight="fill" />
              Payment Draw Schedule Examples
            </h3>
            <Separator className="mb-4" />
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Standard 3-Draw Schedule</h4>
                  <Badge variant="secondary">Most Common</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Initial Payment (30%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.3).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Mid-Project (40%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.4).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Final Completion (30%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.3).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Milestone-Based Schedule</h4>
                  <Badge variant="secondary" className="bg-green-500/20 text-green-600">Recommended</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Start (20%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.2).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">50% Complete (30%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.3).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">75% Complete (30%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.3).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Final Inspection (20%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.2).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Weekly Progress Schedule</h4>
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-600">Long Projects</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Week 1 (25%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.25).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Week 2 (25%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.25).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Week 3 (25%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.25).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Final (25%)</span>
                    <span className="font-semibold">${Math.floor(amount * 0.25).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200">
                <div className="flex items-start gap-2">
                  <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-900 dark:text-amber-100">
                    <strong>Note:</strong> Payment schedules are customizable. Discuss with your contractor to agree on a schedule that works for both parties. All payments are held in escrow until milestones are verified.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" weight="fill" />
              Warranty Protection
            </h3>
            <Separator className="mb-4" />

            <div className="space-y-4">
              <div
                onClick={() => setSelectedWarranty('basic')}
                className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedWarranty === 'basic'
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-border hover:border-primary/50 hover:bg-muted/30'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-bold">Basic Warranty</h4>
                  <Badge variant={selectedWarranty === 'basic' ? 'default' : 'outline'} className="text-xs px-3 py-1">FREE</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">1-year workmanship guarantee</p>
                <div className="text-2xl font-bold text-primary">$0</div>
              </div>

              <div
                onClick={() => setSelectedWarranty('extended')}
                className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedWarranty === 'extended'
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-border hover:border-primary/50 hover:bg-muted/30'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-bold">Extended Warranty</h4>
                  <Badge variant={selectedWarranty === 'extended' ? 'default' : 'outline'} className="text-xs px-3 py-1">2 Years</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">2-year coverage with priority service</p>
                <div className="text-2xl font-bold text-primary">$239</div>
              </div>

              <div
                onClick={() => setSelectedWarranty('premium')}
                className={`p-5 rounded-xl border-2 cursor-pointer transition-all ${
                  selectedWarranty === 'premium'
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-border hover:border-primary/50 hover:bg-muted/30'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-lg font-bold">Premium Warranty</h4>
                  <Badge variant={selectedWarranty === 'premium' ? 'default' : 'outline'} className="text-xs px-3 py-1">3 Years</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">3-year full coverage with 24/7 support</p>
                <div className="text-2xl font-bold text-primary">$439</div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card style={{ backgroundColor: 'var(--card)' }} className="p-6 sticky top-24">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Receipt className="w-7 h-7 text-primary" weight="fill" />
                Payment Summary
              </h3>
            <Separator className="mb-6" />

            <div className="space-y-6">
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wide">Job Details</p>
                <p className="text-lg font-bold mb-1">{jobTitle}</p>
                <p className="text-xs text-muted-foreground">Job ID: {jobId}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-base font-medium">Job Amount</span>
                  <span className="text-lg font-bold">${amount.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-medium">Platform Fee</span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-sm">One-time platform fee that supports FairTradeWorker operations</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <span className="text-base font-bold text-accent">
                    +${platformFee.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-border/50">
                  <span className="text-base font-medium">
                    {selectedWarranty === 'basic' ? 'Basic' : selectedWarranty === 'extended' ? 'Extended' : 'Premium'} Warranty
                  </span>
                  <span className="text-base font-bold text-accent">
                    ${warrantyPrice.toLocaleString()}
                  </span>
                </div>

                {selectedOption !== 'full' && selectedFinanceOption.fee && (
                  <div className="flex items-center justify-between py-2 border-b border-border/50">
                    <span className="text-base font-medium">Processing Fee</span>
                    <span className="text-base font-bold text-accent">
                      +${selectedFinanceOption.fee.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <Separator className="my-4" />

                <div className="bg-primary/10 rounded-xl p-4 border-2 border-primary/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold">Total Due Today</span>
                    <span className="text-2xl font-extrabold text-primary">
                      ${(selectedFinanceOption.totalAmount ? selectedFinanceOption.totalAmount : totalAmount).toLocaleString()}
                    </span>
                  </div>

                  {selectedOption !== 'full' && (
                    <div className="flex items-center justify-between pt-2 border-t border-primary/20">
                      <span className="text-sm text-muted-foreground">First Payment</span>
                      <span className="text-sm font-semibold">
                        ${selectedFinanceOption.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-start gap-2 text-xs text-muted-foreground">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <p>Funds held in escrow until job completion</p>
                </div>
                
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 space-y-2 text-xs">
                  <h4 className="font-semibold text-sm flex items-center gap-2">
                    <MapPin className="w-4 h-4" weight="fill" />
                    Platform Fee Breakdown
                  </h4>
                  <p className="text-muted-foreground">
                    {selectedOption === 'full' ? (
                      <>A one-time ${platformFee} platform fee per job helps maintain FairTradeWorker infrastructure, secure payments, and support services. Territory operators separately pay FIPS-based pricing (starting at $79 one-time + $7.99/month) for exclusive lead rights in their area.</>
                    ) : (
                      <>For payment schedules with installments: $5 platform fee for the first two draws, $20 for the final draw (total $30). This helps maintain FairTradeWorker infrastructure, secure payments, and support services. Territory operators separately pay FIPS-based pricing (starting at $79 one-time + $7.99/month) for exclusive lead rights in their area.</>
                    )}
                  </p>
                  <div className="flex justify-between items-center pt-2 border-t border-primary/20">
                    <span className="font-medium">Your Platform Fee:</span>
                    <span className="font-bold text-primary">
                      {selectedOption === 'full' ? `$${platformFee} one-time` : '$5 + $5 + $20 = $30 total'}
                    </span>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment to Contractor</span>
                    <span className="font-semibold">${amount.toLocaleString()}</span>
                  </div>
                  <div className="text-muted-foreground text-[10px] leading-tight">
                    Contractor receives 100% of job payment. No platform fees deducted.
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-2">
                <Checkbox 
                  id="terms" 
                  checked={agreeToTerms}
                  onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
                />
                <label
                  htmlFor="terms"
                  className="text-xs text-muted-foreground leading-tight cursor-pointer"
                >
                  I agree to the{' '}
                  <span className="text-primary underline">Terms of Service</span> and{' '}
                  <span className="text-primary underline">Escrow Agreement</span>
                </label>
              </div>

              <Button 
                onClick={handlePayment} 
                disabled={processing || !agreeToTerms} 
                size="lg" 
                className="w-full h-14 text-base"
              >
                {processing ? (
                  <>
                    <Clock className="w-5 h-5 mr-2 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Lock className="w-5 h-5 mr-2" weight="fill" />
                    Complete Secure Payment
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4" weight="fill" />
                <span>Secured by Stripe</span>
                <span>•</span>
                <span>PCI Compliant</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Payment Draw Schedule Examples */}
      <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary" weight="fill" />
          Payment Draw Schedule Examples
        </h3>
        <Separator className="mb-4" />
        <p className="text-sm text-muted-foreground mb-6">
          For larger projects, payments can be structured in draws based on project milestones. Here are common examples:
        </p>
        
        <div className="space-y-6">
          {/* Example 1: 3-Draw Schedule */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <h4 className="font-bold text-base mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
              Example 1: 3-Draw Schedule ($10,000 Project)
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 1: Project Start</p>
                  <p className="text-xs text-muted-foreground">Upon contract signing and materials ordered</p>
                </div>
                <span className="font-bold text-primary">$3,000 (30%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 2: Mid-Project</p>
                  <p className="text-xs text-muted-foreground">50% completion milestone reached</p>
                </div>
                <span className="font-bold text-primary">$4,000 (40%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-primary/30">
                <div>
                  <p className="font-semibold text-sm">Draw 3: Final Completion</p>
                  <p className="text-xs text-muted-foreground">Job completed and approved by homeowner</p>
                </div>
                <span className="font-bold text-primary">$3,000 (30%)</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border mt-2">
                <span className="font-semibold">Total Project Amount:</span>
                <span className="font-bold text-lg">$10,000</span>
              </div>
            </div>
          </div>

          {/* Example 2: 4-Draw Schedule */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <h4 className="font-bold text-base mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
              Example 2: 4-Draw Schedule ($25,000 Project)
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 1: Initial Deposit</p>
                  <p className="text-xs text-muted-foreground">Materials and permits secured</p>
                </div>
                <span className="font-bold text-primary">$5,000 (20%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 2: Foundation/Structure</p>
                  <p className="text-xs text-muted-foreground">Foundation work completed</p>
                </div>
                <span className="font-bold text-primary">$7,500 (30%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 3: Rough-In Complete</p>
                  <p className="text-xs text-muted-foreground">All rough work inspected and approved</p>
                </div>
                <span className="font-bold text-primary">$7,500 (30%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-primary/30">
                <div>
                  <p className="font-semibold text-sm">Draw 4: Final Completion</p>
                  <p className="text-xs text-muted-foreground">Final inspection passed, cleanup done</p>
                </div>
                <span className="font-bold text-primary">$5,000 (20%)</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border mt-2">
                <span className="font-semibold">Total Project Amount:</span>
                <span className="font-bold text-lg">$25,000</span>
              </div>
            </div>
          </div>

          {/* Example 3: 5-Draw Schedule */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <h4 className="font-bold text-base mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" weight="fill" />
              Example 3: 5-Draw Schedule ($50,000 Project)
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 1: Contract Signing</p>
                  <p className="text-xs text-muted-foreground">Initial deposit and materials ordered</p>
                </div>
                <span className="font-bold text-primary">$7,500 (15%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 2: Site Prep Complete</p>
                  <p className="text-xs text-muted-foreground">Site preparation and foundation</p>
                </div>
                <span className="font-bold text-primary">$10,000 (20%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 3: Framing Complete</p>
                  <p className="text-xs text-muted-foreground">Structure framed and inspected</p>
                </div>
                <span className="font-bold text-primary">$12,500 (25%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                <div>
                  <p className="font-semibold text-sm">Draw 4: Rough-In Complete</p>
                  <p className="text-xs text-muted-foreground">Electrical, plumbing, HVAC rough-in done</p>
                </div>
                <span className="font-bold text-primary">$12,500 (25%)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-background rounded-lg border border-primary/30">
                <div>
                  <p className="font-semibold text-sm">Draw 5: Final Completion</p>
                  <p className="text-xs text-muted-foreground">All work complete, final inspection passed</p>
                </div>
                <span className="font-bold text-primary">$7,500 (15%)</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border mt-2">
                <span className="font-semibold">Total Project Amount:</span>
                <span className="font-bold text-lg">$50,000</span>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" weight="fill" />
              <div className="space-y-2 text-sm">
                <p className="font-semibold">How Draw Schedules Work:</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
                  <li>Each draw is released only after the milestone is verified and approved</li>
                  <li>Platform fee: $5 for first two draws, $20 for final draw (total $30)</li>
                  <li>Contractor receives 100% of each draw amount (no platform fees deducted)</li>
                  <li>All funds held securely in escrow until milestone completion</li>
                  <li>Homeowner can request adjustments to draw schedule before project starts</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ backgroundColor: 'var(--card)' }} className="p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Question className="w-5 h-5 text-primary" weight="fill" />
          Frequently Asked Questions
        </h3>
        <Separator className="mb-4" />
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">When will work begin?</h4>
            <p className="text-sm text-muted-foreground">Work typically begins within 3-5 business days of payment confirmation. Your contractor will contact you within 24 hours to schedule.</p>
          </div>
          
          <div>
            <h4 className="font-semibold text-sm mb-2">What is the escrow process?</h4>
            <p className="text-sm text-muted-foreground">Funds are held securely in escrow until the job is completed and you approve the work. This protects both homeowners and contractors.</p>
          </div>
          
          <div>
            <h4 className="font-semibold text-sm mb-2">Can I get a refund?</h4>
            <p className="text-sm text-muted-foreground">Full refunds are available if work hasn't started. After work begins, our dispute resolution team handles any issues fairly for both parties.</p>
          </div>
          
          <div>
            <h4 className="font-semibold text-sm mb-2">What are the financing terms?</h4>
            <p className="text-sm text-muted-foreground">We offer 0% APR financing for 12 months to qualified customers. 3-month payment plans have a 2% processing fee.</p>
          </div>
          
          <div>
            <h4 className="font-semibold text-sm mb-2">What does the platform fee cover?</h4>
            <p className="text-sm text-muted-foreground">The one-time platform fee covers secure payment processing, escrow services, customer support, and platform maintenance.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
