import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  Wallet,
  Receipt,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Download,
  Eye,
  Calendar,
  DollarSign,
  TrendingUp,
  Bank,
  QrCode,
  Lock
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

interface Payment {
  id: string;
  type: 'incoming' | 'outgoing';
  amount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  method: 'card' | 'bank' | 'wallet' | 'check';
  description: string;
  date: string;
  transactionId: string;
  relatedTo: string;
  fees: number;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'wallet';
  name: string;
  last4?: string;
  expiry?: string;
  isDefault: boolean;
  verified: boolean;
}

export function PaymentProcessing() {
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: '1',
      type: 'incoming',
      amount: 4500,
      status: 'completed',
      method: 'card',
      description: 'Payment for Kitchen Remodel - Johnson',
      date: '2025-01-18',
      transactionId: 'txn_abc123',
      relatedTo: 'Project #1234',
      fees: 0,
    },
    {
      id: '2',
      type: 'incoming',
      amount: 12000,
      status: 'processing',
      method: 'bank',
      description: 'Deposit for Roof Replacement - Wilson',
      date: '2025-01-19',
      transactionId: 'txn_def456',
      relatedTo: 'Project #1235',
      fees: 0,
    },
    {
      id: '3',
      type: 'outgoing',
      amount: 2500,
      status: 'completed',
      method: 'bank',
      description: 'Subcontractor Payment - Electrical Work',
      date: '2025-01-17',
      transactionId: 'txn_ghi789',
      relatedTo: 'Project #1234',
      fees: 2.50,
    },
  ]);

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      name: 'Visa ending in 4242',
      last4: '4242',
      expiry: '12/25',
      isDefault: true,
      verified: true,
    },
    {
      id: '2',
      type: 'bank',
      name: 'Chase Checking',
      last4: '5678',
      isDefault: false,
      verified: true,
    },
  ]);

  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddMethod, setShowAddMethod] = useState(false);

  const totalIncoming = payments
    .filter(p => p.type === 'incoming' && p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalOutgoing = payments
    .filter(p => p.type === 'outgoing' && p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments
    .filter(p => p.status === 'pending' || p.status === 'processing')
    .reduce((sum, p) => sum + (p.type === 'incoming' ? p.amount : -p.amount), 0);
  const netBalance = totalIncoming - totalOutgoing;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'processing':
        return 'bg-blue-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <CreditCard className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Payment Processing</h1>
              </div>
              <p className="text-muted-foreground">
                Manage payments, invoices, and financial transactions
              </p>
            </div>
            <PushableButton
              onClick={() => setShowAddPayment(true)}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Payment
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Net Balance</span>
                <Wallet className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">${netBalance.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Incoming</span>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2 text-green-600">
                ${totalIncoming.toLocaleString()}
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Outgoing</span>
                <TrendingUp className="w-5 h-5 text-red-500 rotate-180" />
              </div>
              <p className="text-2xl font-bold mt-2 text-red-600">
                ${totalOutgoing.toLocaleString()}
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending</span>
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${Math.abs(pendingAmount).toLocaleString()}</p>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="payments" className="space-y-6">
          <TabsList>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="methods">Payment Methods</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Recent Payments</h2>
                <div className="flex gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {payments.map((payment) => (
                  <div key={payment.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          payment.type === 'incoming' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
                        }`}>
                          {payment.type === 'incoming' ? (
                            <TrendingUp className="w-6 h-6 text-green-600" />
                          ) : (
                            <TrendingUp className="w-6 h-6 text-red-600 rotate-180" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{payment.description}</h3>
                            <Badge className={getStatusColor(payment.status)}>
                              {payment.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{payment.relatedTo}</span>
                            <span>{payment.transactionId}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(payment.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${
                            payment.type === 'incoming' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {payment.type === 'incoming' ? '+' : '-'}${payment.amount.toLocaleString()}
                          </p>
                          {payment.fees > 0 && (
                            <p className="text-sm text-muted-foreground">
                              Fees: ${payment.fees.toFixed(2)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button variant="ghost" size="icon">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Payment Methods Tab */}
          <TabsContent value="methods">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Payment Methods</h2>
                <PushableButton
                  onClick={() => setShowAddMethod(true)}
                  size="lg"
                  color="#008bf8"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Method
                </PushableButton>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <Card key={method.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                          method.type === 'card' ? 'bg-blue-100 dark:bg-blue-900/20' :
                          method.type === 'bank' ? 'bg-green-100 dark:bg-green-900/20' :
                          'bg-purple-100 dark:bg-purple-900/20'
                        }`}>
                          {method.type === 'card' ? (
                            <CreditCard className="w-6 h-6 text-blue-600" />
                          ) : method.type === 'bank' ? (
                            <Bank className="w-6 h-6 text-green-600" />
                          ) : (
                            <Wallet className="w-6 h-6 text-purple-600" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold mb-1">{method.name}</h3>
                          {method.last4 && (
                            <p className="text-sm text-muted-foreground">
                              •••• {method.last4}
                            </p>
                          )}
                          {method.expiry && (
                            <p className="text-sm text-muted-foreground">
                              Expires {method.expiry}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {method.isDefault && (
                          <Badge className="bg-primary">Default</Badge>
                        )}
                        {method.verified && (
                          <Badge className="bg-green-500">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Remove
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Invoices</h2>
                <PushableButton size="lg" color="#008bf8">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Invoice
                </PushableButton>
              </div>

              <div className="text-center py-12">
                <Receipt className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No invoices yet. Create your first invoice to get started.
                </p>
                <PushableButton size="lg" color="#008bf8">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Invoice
                </PushableButton>
              </div>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-xl font-bold mb-4">Payment Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Total Received</span>
                    <span className="font-semibold text-green-600">
                      ${totalIncoming.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Paid</span>
                    <span className="font-semibold text-red-600">
                      ${totalOutgoing.toLocaleString()}
                    </span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-bold">
                    <span>Net Balance</span>
                    <span className="text-primary">
                      ${netBalance.toLocaleString()}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-xl font-bold mb-4">Payment Methods</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Card Payments</span>
                    <span className="font-semibold">
                      {payments.filter(p => p.method === 'card').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bank Transfers</span>
                    <span className="font-semibold">
                      {payments.filter(p => p.method === 'bank').length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wallet Payments</span>
                    <span className="font-semibold">
                      {payments.filter(p => p.method === 'wallet').length}
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
