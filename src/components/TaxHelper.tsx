import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  FileText,
  CheckCircle,
  Info,
  Receipt,
  Building,
  Car,
  Wrench,
  Shield,
  GraduationCap,
  Phone,
  Desktop
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';

interface Deduction {
  id: string;
  category: string;
  name: string;
  description: string;
  amount: number;
  icon: any;
  maxAmount?: number;
}

export function TaxHelper() {
  const [grossIncome, setGrossIncome] = useState(0);
  const [deductions, setDeductions] = useState<Deduction[]>([
    {
      id: '1',
      category: 'Business Expenses',
      name: 'Materials & Supplies',
      description: 'Cost of materials and supplies used in your business',
      amount: 0,
      icon: Building,
    },
    {
      id: '2',
      category: 'Business Expenses',
      name: 'Tools & Equipment',
      description: 'Tools, equipment, and machinery purchases',
      amount: 0,
      icon: Wrench,
    },
    {
      id: '3',
      category: 'Vehicle',
      name: 'Vehicle Expenses',
      description: 'Gas, maintenance, repairs, and depreciation',
      amount: 0,
      icon: Car,
    },
    {
      id: '4',
      category: 'Professional',
      name: 'Licenses & Certifications',
      description: 'Professional licenses, certifications, and training',
      amount: 0,
      icon: GraduationCap,
    },
    {
      id: '5',
      category: 'Business Expenses',
      name: 'Insurance Premiums',
      description: 'Business insurance, liability, and health insurance',
      amount: 0,
      icon: Shield,
    },
    {
      id: '6',
      category: 'Business Expenses',
      name: 'Phone & Internet',
      description: 'Business phone and internet expenses',
      amount: 0,
      icon: Phone,
    },
    {
      id: '7',
      category: 'Business Expenses',
      name: 'Software & Technology',
      description: 'Business software, apps, and technology tools',
      amount: 0,
      icon: Desktop,
    },
  ]);

  const updateDeduction = (id: string, amount: number) => {
    setDeductions(deductions.map(ded =>
      ded.id === id ? { ...ded, amount } : ded
    ));
  };

  const totalDeductions = deductions.reduce((sum, ded) => sum + ded.amount, 0);
  const taxableIncome = Math.max(0, grossIncome - totalDeductions);
  const estimatedTax = taxableIncome * 0.15; // Simplified 15% self-employment tax

  const deductionCategories = [
    'Business Expenses',
    'Vehicle',
    'Professional',
    'Home Office',
  ];

  const commonDeductions = [
    {
      name: 'Home Office Deduction',
      description: 'Deduct a portion of your home expenses if you use part of your home exclusively for business',
      maxAmount: 5000,
      requirements: ['Exclusive business use', 'Regular use', 'Principal place of business'],
    },
    {
      name: 'Meals & Entertainment',
      description: '50% of business meals with clients or during business travel',
      maxAmount: 0,
      requirements: ['Business purpose', 'Client or business associate present'],
    },
    {
      name: 'Travel Expenses',
      description: 'Airfare, hotels, meals, and transportation for business travel',
      maxAmount: 0,
      requirements: ['Away from home', 'Business purpose', 'Overnight stay'],
    },
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Calculator className="w-12 h-12 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Tax Helper</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Calculate your tax deductions and estimate your tax liability
          </p>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">Tax Calculator</TabsTrigger>
            <TabsTrigger value="deductions">Common Deductions</TabsTrigger>
            <TabsTrigger value="forms">Tax Forms</TabsTrigger>
          </TabsList>

          {/* Calculator Tab */}
          <TabsContent value="calculator">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Income Input */}
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Income Information</h2>
                  <div>
                    <Label htmlFor="gross-income">Gross Business Income</Label>
                    <Input
                      id="gross-income"
                      type="number"
                      value={grossIncome}
                      onChange={(e) => setGrossIncome(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className="text-2xl"
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      Enter your total business income for the year
                    </p>
                  </div>
                </Card>

                {/* Deductions */}
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Business Deductions</h2>
                  <div className="space-y-4">
                    {deductions.map((deduction) => (
                      <div key={deduction.id} className="p-4 border rounded-lg">
                        <div className="flex items-start gap-4 mb-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <deduction.icon className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold mb-1">{deduction.name}</h3>
                            <p className="text-sm text-muted-foreground mb-3">
                              {deduction.description}
                            </p>
                            <div className="flex items-center gap-2">
                              <Label htmlFor={`ded-${deduction.id}`} className="text-sm">
                                Amount:
                              </Label>
                              <Input
                                id={`ded-${deduction.id}`}
                                type="number"
                                value={deduction.amount}
                                onChange={(e) => updateDeduction(deduction.id, parseFloat(e.target.value) || 0)}
                                min="0"
                                step="0.01"
                                className="w-32"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Summary */}
              <div className="space-y-6">
                <Card className="p-6 sticky top-6">
                  <h2 className="text-2xl font-bold mb-6">Tax Summary</h2>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Gross Income:</span>
                      <span className="font-semibold">${grossIncome.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Deductions:</span>
                      <span className="font-semibold text-green-600">
                        -${totalDeductions.toLocaleString()}
                      </span>
                    </div>
                    <div className="border-t pt-4 flex justify-between text-xl font-bold">
                      <span>Taxable Income:</span>
                      <span className="text-primary">${taxableIncome.toLocaleString()}</span>
                    </div>
                    <div className="border-t pt-4 flex justify-between text-xl font-bold">
                      <span>Estimated Tax (15%):</span>
                      <span className="text-destructive">${estimatedTax.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This is an estimate. Consult a tax professional for accurate calculations.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Common Deductions Tab */}
          <TabsContent value="deductions">
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Common Business Deductions</h2>
                <div className="space-y-4">
                  {commonDeductions.map((deduction, index) => (
                    <div key={index} className="p-6 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-xl font-bold mb-2">{deduction.name}</h3>
                          <p className="text-muted-foreground mb-4">{deduction.description}</p>
                        </div>
                        {deduction.maxAmount > 0 && (
                          <Badge variant="outline">Max: ${deduction.maxAmount.toLocaleString()}</Badge>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">Requirements:</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {deduction.requirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Deduction Tips</h2>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">
                      Keep detailed records of all business expenses with receipts
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">
                      Separate business and personal expenses using a dedicated business account
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">
                      Track mileage for business travel using a mileage log
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm">
                      Consult with a tax professional for complex situations
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Forms Tab */}
          <TabsContent value="forms">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Tax Forms & Resources</h2>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="w-6 h-6 text-primary" />
                    <h3 className="font-bold">Schedule C (Form 1040)</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Profit or Loss from Business (Sole Proprietorship)
                  </p>
                  <Button variant="outline" size="sm">
                    Download Form
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="w-6 h-6 text-primary" />
                    <h3 className="font-bold">Schedule SE (Form 1040)</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Self-Employment Tax
                  </p>
                  <Button variant="outline" size="sm">
                    Download Form
                  </Button>
                </div>

                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="w-6 h-6 text-primary" />
                    <h3 className="font-bold">Form 8829</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    Expenses for Business Use of Your Home
                  </p>
                  <Button variant="outline" size="sm">
                    Download Form
                  </Button>
                </div>

                <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Info className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      <strong>Important:</strong> This tool provides estimates only. Always consult with a 
                      qualified tax professional or CPA for accurate tax preparation and filing.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
