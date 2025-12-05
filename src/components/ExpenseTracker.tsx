import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Receipt,
  Plus,
  Trash,
  Pencil,
  SlidersHorizontal,
  Download,
  ChartBar,
  Calendar,
  Tag,
  CurrencyDollar,
  TrendUp,
  TrendDown,
  FileArrowDown
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  receipt?: string;
  taxDeductible: boolean;
}

export function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: '1',
      date: '2025-01-15',
      category: 'Materials',
      description: 'Lumber and hardware',
      amount: 450.00,
      taxDeductible: true,
    },
    {
      id: '2',
      date: '2025-01-14',
      category: 'Tools',
      description: 'Power drill and accessories',
      amount: 289.99,
      taxDeductible: true,
    },
    {
      id: '3',
      date: '2025-01-12',
      category: 'Vehicle',
      description: 'Gas and maintenance',
      amount: 125.50,
      taxDeductible: true,
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');

  const categories = [
    'Materials',
    'Tools',
    'Vehicle',
    'Insurance',
    'Licenses',
    'Marketing',
    'Office',
    'Utilities',
    'Other',
  ];

  const [formData, setFormData] = useState<Omit<Expense, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    category: 'Materials',
    description: '',
    amount: 0,
    taxDeductible: true,
  });

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const taxDeductibleTotal = expenses
    .filter(exp => exp.taxDeductible)
    .reduce((sum, exp) => sum + exp.amount, 0);

  const categoryTotals = categories.reduce((acc, cat) => {
    acc[cat] = expenses
      .filter(exp => exp.category === cat)
      .reduce((sum, exp) => sum + exp.amount, 0);
    return acc;
  }, {} as Record<string, number>);

  const handleAddExpense = () => {
    if (!formData.description || formData.amount <= 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingId) {
      setExpenses(expenses.map(exp =>
        exp.id === editingId ? { ...formData, id: editingId } : exp
      ));
      setEditingId(null);
      toast.success('Expense updated');
    } else {
      const newExpense: Expense = {
        ...formData,
        id: Date.now().toString(),
      };
      setExpenses([...expenses, newExpense]);
      toast.success('Expense added');
    }

    setFormData({
      date: new Date().toISOString().split('T')[0],
      category: 'Materials',
      description: '',
      amount: 0,
      taxDeductible: true,
    });
    setShowAddForm(false);
  };

  const handleEdit = (expense: Expense) => {
    setFormData({
      date: expense.date,
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      taxDeductible: expense.taxDeductible,
    });
    setEditingId(expense.id);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
    toast.success('Expense deleted');
  };

  const filteredExpenses = expenses.filter(exp => {
    const matchesCategory = filterCategory === 'all' || exp.category === filterCategory;
    const matchesMonth = filterMonth === 'all' || exp.date.startsWith(filterMonth);
    return matchesCategory && matchesMonth;
  });

  const handleExport = () => {
    toast.success('Exporting expenses to CSV...');
    // In a real app, this would generate and download a CSV file
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Expense Tracker"
              description="Track all your business expenses to maximize tax deductions and manage your finances. Categorize expenses, attach receipts, and export for tax filing."
              features={[
                "Track expenses by category (materials, tools, vehicle, etc.)",
                "Mark expenses as tax-deductible",
                "Attach receipts and documentation",
                "View expense reports and summaries",
                "Export data for tax preparation"
              ]}
              linkTo="#help"
              linkText="Learn about expense tracking"
              variant="tip"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Receipt className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Expense Tracker</h1>
                  <HelpIcon
                    content="Track business expenses to maximize tax deductions. Categorize expenses, attach receipts, and export for tax filing."
                    title="Expense Tracker"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Track your business expenses and prepare for tax season
              </p>
            </div>
            <PushableButton
              onClick={() => {
                setShowAddForm(true);
                setEditingId(null);
                setFormData({
                  date: new Date().toISOString().split('T')[0],
                  category: 'Materials',
                  description: '',
                  amount: 0,
                  taxDeductible: true,
                });
              }}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </PushableButton>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Summary Cards */}
          <div className="lg:col-span-3 grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Expenses</span>
                <HelpIcon
                  content="Sum of all tracked business expenses across all categories and time periods."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CurrencyDollar className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold">${totalExpenses.toFixed(2)}</p>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Tax Deductible</span>
                <HelpIcon
                  content="Total expenses marked as tax-deductible. These can be claimed on your tax return to reduce taxable income."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <FileArrowDown className="w-5 h-5 text-green-500" />
                <p className="text-3xl font-bold text-green-600">${taxDeductibleTotal.toFixed(2)}</p>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">This Month</span>
                <HelpIcon
                  content="Total expenses for the current month. Track monthly spending patterns and budget accordingly."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Calendar className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold">
                  ${expenses
                    .filter(exp => {
                      const expDate = new Date(exp.date);
                      const now = new Date();
                      return expDate.getMonth() === now.getMonth() &&
                             expDate.getFullYear() === now.getFullYear();
                    })
                    .reduce((sum, exp) => sum + exp.amount, 0)
                    .toFixed(2)}
                </p>
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Entries</span>
                <HelpIcon
                  content="Total number of expense entries tracked. Each entry represents a business expense with details and receipt."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Receipt className="w-5 h-5 text-primary" />
                <p className="text-3xl font-bold">{expenses.length}</p>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Filters */}
            <Card className="p-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label>Category</Label>
                  <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Label>Month</Label>
                  <Select value={filterMonth} onValueChange={setFilterMonth}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Months</SelectItem>
                      <SelectItem value="2025-01">January 2025</SelectItem>
                      <SelectItem value="2025-02">February 2025</SelectItem>
                      <SelectItem value="2025-03">March 2025</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </Card>

            {/* Expenses List */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Expenses</h2>
              <div className="space-y-3">
                {filteredExpenses.length === 0 ? (
                  <div className="text-center py-12">
                    <Receipt className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No expenses found</p>
                  </div>
                ) : (
                  filteredExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline">{expense.category}</Badge>
                          <span className="font-semibold">{expense.description}</span>
                          {expense.taxDeductible && (
                            <Badge className="bg-green-100 text-green-700">Tax Deductible</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(expense.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-xl font-bold">${expense.amount.toFixed(2)}</span>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(expense)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(expense.id)}
                          >
                            <Trash className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar - Categories & Charts */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <ChartBar className="w-5 h-5 text-primary" />
                By Category
              </h3>
              <div className="space-y-3">
                {categories.map(cat => {
                  const total = categoryTotals[cat] || 0;
                  const percentage = totalExpenses > 0 ? (total / totalExpenses) * 100 : 0;
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm">{cat}</span>
                        <span className="text-sm font-semibold">${total.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Export to CSV
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileArrowDown className="w-4 h-4 mr-2" />
                  Tax Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <ChartBar className="w-4 h-4 mr-2" />
                  View Reports
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-background rounded-lg max-w-2xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {editingId ? 'Edit Expense' : 'Add Expense'}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingId(null);
                  }}
                >
                  <Trash className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger id="category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Expense description"
                  />
                </div>

                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="taxDeductible"
                    checked={formData.taxDeductible}
                    onChange={(e) => setFormData({ ...formData, taxDeductible: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="taxDeductible">Tax Deductible</Label>
                </div>

                <div className="flex gap-4">
                  <PushableButton
                    onClick={handleAddExpense}
                    size="lg"
                    color="#008bf8"
                    className="flex-1"
                  >
                    {editingId ? 'Update' : 'Add'} Expense
                  </PushableButton>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingId(null);
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
