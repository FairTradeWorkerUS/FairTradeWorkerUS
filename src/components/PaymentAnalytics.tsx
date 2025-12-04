import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import {
  CurrencyDollar,
  TrendUp,
  TrendDown,
  ChartLine,
  Calendar,
  Clock,
  Receipt,
  CreditCard,
  Bank,
  Wallet,
  ArrowUp,
  ArrowDown,
  Circle
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { dataStore } from '@/lib/store';
import type { Job, Earnings } from '@/lib/types';
import { format } from 'date-fns';

interface PaymentAnalyticsProps {
  userId: string;
  userRole: 'homeowner' | 'contractor';
  earnings?: Earnings | null;
}

interface Transaction {
  id: string;
  type: 'payment' | 'payout' | 'refund' | 'fee';
  amount: number;
  date: Date;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  relatedJobId?: string;
}

interface MonthlyData {
  month: string;
  income: number;
  expenses: number;
  net: number;
  transactions: number;
  change: number;
}

export function PaymentAnalytics({ userId, userRole, earnings }: PaymentAnalyticsProps) {
  const [timeRange, setTimeRange] = useState<'30d' | '90d' | '1y' | 'all'>('90d');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useMemo(() => {
    loadTransactionData();
  }, [userId, timeRange]);

  const loadTransactionData = async () => {
    setLoading(true);
    try {
      let userJobs: Job[] = [];
      if (userRole === 'homeowner') {
        userJobs = await dataStore.getJobs().then(jobs =>
          jobs.filter(j => j.homeownerId === userId)
        );
      } else {
        userJobs = await dataStore.getJobsForContractor(userId);
      }
      setJobs(userJobs);

      // Generate transaction history
      const txns: Transaction[] = [];
      const now = new Date();
      
      userJobs.forEach(job => {
        if (job.status === 'completed' && job.estimatedCost) {
          const cost = job.estimatedCost;
          const jobValue = typeof cost === 'object' ? (cost.min + cost.max) / 2 : (typeof cost === 'number' ? cost : parseFloat(String(cost || '0')));
          
          if (userRole === 'homeowner') {
            // Payment transaction
            txns.push({
              id: `payment-${job.id}`,
              type: 'payment',
              amount: -jobValue,
              date: job.completedAt || job.updatedAt,
              description: `Payment for ${job.title}`,
              status: 'completed',
              relatedJobId: job.id
            });
          } else {
            // Payout transaction
            txns.push({
              id: `payout-${job.id}`,
              type: 'payout',
              amount: jobValue,
              date: job.completedAt || job.updatedAt,
              description: `Earnings from ${job.title}`,
              status: 'completed',
              relatedJobId: job.id
            });
          }
        }
      });

      // Filter by time range
      const rangeDays = timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : timeRange === '1y' ? 365 : Infinity;
      const cutoffDate = new Date(now.getTime() - rangeDays * 24 * 60 * 60 * 1000);
      const filteredTxns = txns.filter(t => t.date >= cutoffDate);

      // Sort by date
      filteredTxns.sort((a, b) => b.date.getTime() - a.date.getTime());
      setTransactions(filteredTxns);
    } catch (error) {
      console.error('Failed to load transaction data:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthlyData = useMemo(() => {
    const monthlyMap = new Map<string, { income: number; expenses: number; transactions: number }>();

    transactions.forEach(txn => {
      const monthKey = format(new Date(txn.date), 'MMM yyyy');
      const existing = monthlyMap.get(monthKey) || { income: 0, expenses: 0, transactions: 0 };
      
      if (txn.amount > 0) {
        existing.income += txn.amount;
      } else {
        existing.expenses += Math.abs(txn.amount);
      }
      existing.transactions += 1;
      
      monthlyMap.set(monthKey, existing);
    });

    const sorted = Array.from(monthlyMap.entries())
      .sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime())
      .map(([month, data], index, arr) => {
        const net = data.income - data.expenses;
        const prevMonth = index > 0 ? arr[index - 1][1] : null;
        const change = prevMonth ? ((net - (prevMonth.income - prevMonth.expenses)) / Math.abs(prevMonth.income - prevMonth.expenses)) * 100 : 0;
        
        return {
          month,
          income: data.income,
          expenses: data.expenses,
          net,
          transactions: data.transactions,
          change
        };
      });

    return sorted;
  }, [transactions]);

  const totalIncome = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));
  const netAmount = totalIncome - totalExpenses;

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'payment': return <CreditCard className="w-4 h-4" />;
      case 'payout': return <Bank className="w-4 h-4" />;
      case 'refund': return <ArrowDown className="w-4 h-4" />;
      case 'fee': return <Receipt className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                {userRole === 'contractor' ? 'Total Earnings' : 'Total Spent'}
              </span>
              <CurrencyDollar className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold">{totalIncome.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <TrendUp className="w-3 h-3 text-green-500" />
              <span>All time</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">
                {userRole === 'contractor' ? 'Net Income' : 'Total Paid'}
              </span>
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <p className="text-3xl font-bold">{netAmount.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <span>{transactions.length} transactions</span>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Avg per Transaction</span>
              <ChartLine className="w-5 h-5 text-accent" />
            </div>
            <p className="text-3xl font-bold">
              {transactions.length > 0
                ? (totalIncome / transactions.filter(t => t.amount > 0).length).toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
                : '$0'}
            </p>
            <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>Last {timeRange === '30d' ? '30 days' : timeRange === '90d' ? '90 days' : timeRange === '1y' ? 'year' : 'all time'}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="timeline" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Trends</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Transaction History</CardTitle>
                <select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as any)}
                  className="text-sm px-3 py-1 rounded-lg bg-background border border-border"
                >
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="1y">Last Year</option>
                  <option value="all">All Time</option>
                </select>
              </div>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-12">
                  <Receipt className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">No transactions found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((txn, index) => (
                    <motion.div
                      key={txn.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          txn.type === 'payout' ? 'bg-green-500/10 text-green-600' :
                          txn.type === 'payment' ? 'bg-red-500/10 text-red-600' :
                          'bg-muted'
                        }`}>
                          {getTransactionIcon(txn.type)}
                        </div>
                        <div>
                          <p className="font-semibold">{txn.description}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(txn.date), 'MMM d, yyyy')}
                            {txn.status === 'pending' && (
                              <Badge variant="secondary" className="text-xs">Pending</Badge>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold text-lg ${
                          txn.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {txn.amount > 0 ? '+' : ''}{txn.amount.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {monthlyData.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No monthly data available</p>
              ) : (
                <div className="space-y-4">
                  {monthlyData.map((month, index) => (
                    <div key={month.month} className="p-4 rounded-lg bg-background/50 border border-border/50">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{month.month}</h4>
                          <p className="text-xs text-muted-foreground">{month.transactions} transactions</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">{month.net.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}</p>
                          {month.change !== 0 && (
                            <div className={`flex items-center gap-1 text-xs ${
                              month.change > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {month.change > 0 ? <TrendUp className="w-3 h-3" /> : <TrendDown className="w-3 h-3" />}
                              {Math.abs(month.change).toFixed(1)}%
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Income</p>
                          <p className="font-semibold text-green-600">
                            {month.income.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Expenses</p>
                          <p className="font-semibold text-red-600">
                            {month.expenses.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle>Financial Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {monthlyData.length >= 2 && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-2">
                    <TrendUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">
                        Growth Trend
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-500">
                        Your {userRole === 'contractor' ? 'earnings' : 'spending'} has {monthlyData[monthlyData.length - 1].change > 0 ? 'increased' : 'decreased'} by {Math.abs(monthlyData[monthlyData.length - 1].change).toFixed(1)}% compared to last month.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {totalIncome > 0 && (
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-start gap-2">
                    <CurrencyDollar className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-1">
                        Total Activity
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-500">
                        You've processed {transactions.length} transactions with a total value of {totalIncome.toLocaleString(undefined, { style: 'currency', currency: 'USD' })}.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {monthlyData.length > 0 && (
                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  <div className="flex items-start gap-2">
                    <ChartLine className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-purple-700 dark:text-purple-400 mb-1">
                        Average Transaction
                      </p>
                      <p className="text-xs text-purple-600 dark:text-purple-500">
                        Your average transaction value is {(totalIncome / Math.max(1, transactions.filter(t => t.amount > 0).length)).toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

