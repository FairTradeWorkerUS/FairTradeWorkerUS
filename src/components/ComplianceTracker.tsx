import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  WarningTriangle,
  FileText,
  Calendar,
  Download,
  Plus,
  SlidersHorizontal,
  MagnifyingGlass,
  TrendUp
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface ComplianceItem {
  id: string;
  name: string;
  type: 'license' | 'insurance' | 'permit' | 'certification' | 'safety';
  status: 'compliant' | 'expiring' | 'expired' | 'missing';
  expiryDate: string;
  renewalDate: string;
  issuer: string;
  documentNumber: string;
  notes: string;
  daysUntilExpiry: number;
}

export function ComplianceTracker() {
  const [items, setItems] = useState<ComplianceItem[]>([
    {
      id: '1',
      name: 'General Contractor License',
      type: 'license',
      status: 'compliant',
      expiryDate: '2026-12-31',
      renewalDate: '2026-11-01',
      issuer: 'Texas State Licensing Board',
      documentNumber: 'GC-2024-12345',
      notes: 'Active and in good standing',
      daysUntilExpiry: 712,
    },
    {
      id: '2',
      name: 'General Liability Insurance',
      type: 'insurance',
      status: 'expiring',
      expiryDate: '2025-03-15',
      renewalDate: '2025-02-15',
      issuer: 'State Farm Insurance',
      documentNumber: 'POL-2024-789',
      notes: 'Renewal due in 2 months',
      daysUntilExpiry: 54,
    },
    {
      id: '3',
      name: 'OSHA 30-Hour Certification',
      type: 'certification',
      status: 'expired',
      expiryDate: '2024-12-31',
      renewalDate: '2025-01-15',
      issuer: 'OSHA',
      documentNumber: 'OSH-2021-456',
      notes: 'Expired. Renewal required immediately.',
      daysUntilExpiry: -18,
    },
  ]);

  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
        return 'bg-green-500';
      case 'expiring':
        return 'bg-yellow-500';
      case 'expired':
        return 'bg-red-500';
      case 'missing':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'license':
        return FileText;
      case 'insurance':
        return Shield;
      case 'permit':
        return CheckCircle;
      case 'certification':
        return FileText;
      case 'safety':
        return Shield;
      default:
        return FileText;
    }
  };

  const filteredItems = items.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const compliantItems = items.filter(i => i.status === 'compliant').length;
  const expiringItems = items.filter(i => i.status === 'expiring').length;
  const expiredItems = items.filter(i => i.status === 'expired').length;
  const complianceRate = items.length > 0 ? (compliantItems / items.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Compliance Tracker</h1>
              </div>
              <p className="text-muted-foreground">
                Track licenses, insurance, permits, and certifications
              </p>
            </div>
            <PushableButton size="lg" color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Compliance Rate</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{complianceRate.toFixed(1)}%</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Compliant</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{compliantItems}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Expiring Soon</span>
                <WarningTriangle className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{expiringItems}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Expired</span>
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{expiredItems}</p>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="w-48">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="license">License</SelectItem>
                  <SelectItem value="insurance">Insurance</SelectItem>
                  <SelectItem value="permit">Permit</SelectItem>
                  <SelectItem value="certification">Certification</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="compliant">Compliant</SelectItem>
                  <SelectItem value="expiring">Expiring</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                  <SelectItem value="missing">Missing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="ml-auto">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </Card>

        {/* Compliance Items List */}
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const Icon = getTypeIcon(item.type);
            return (
              <Card key={item.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      item.status === 'compliant' ? 'bg-green-100 dark:bg-green-900/20' :
                      item.status === 'expiring' ? 'bg-yellow-100 dark:bg-yellow-900/20' :
                      item.status === 'expired' ? 'bg-red-100 dark:bg-red-900/20' :
                      'bg-gray-100 dark:bg-gray-900/20'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        item.status === 'compliant' ? 'text-green-600' :
                        item.status === 'expiring' ? 'text-yellow-600' :
                        item.status === 'expired' ? 'text-red-600' :
                        'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{item.name}</h3>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                        <Badge variant="outline">{item.type}</Badge>
                      </div>
                      <div className="grid md:grid-cols-3 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-muted-foreground">Issuer</span>
                          <p className="font-semibold">{item.issuer}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Document Number</span>
                          <p className="font-semibold">{item.documentNumber}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Expiry Date</span>
                          <p className="font-semibold">
                            {new Date(item.expiryDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {item.daysUntilExpiry < 90 && item.daysUntilExpiry >= 0 && (
                        <div className="mb-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                          <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            ⚠️ Expires in {item.daysUntilExpiry} days. Renewal due: {new Date(item.renewalDate).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {item.daysUntilExpiry < 0 && (
                        <div className="mb-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <p className="text-sm text-red-800 dark:text-red-200">
                            ❌ EXPIRED {Math.abs(item.daysUntilExpiry)} days ago. Immediate renewal required.
                          </p>
                        </div>
                      )}
                      <p className="text-sm text-muted-foreground">{item.notes}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <FileText className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
