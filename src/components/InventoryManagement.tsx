import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  Plus,
  Pencil,
  Trash,
  WarningCircle,
  CheckCircle,
  Clock,
  CurrencyDollar,
  TrendDown,
  TrendUp,
  MagnifyingGlass,
  SlidersHorizontal,
  Download,
  Upload,
  ChartBar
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

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  unitPrice: number;
  totalValue: number;
  supplier: string;
  location: string;
  lastRestocked: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'on-order';
}

export function InventoryManagement() {
  const [items, setItems] = useState<InventoryItem[]>([
    {
      id: '1',
      name: '2x4 Lumber (8ft)',
      sku: 'LUM-2X4-8',
      category: 'Lumber',
      quantity: 150,
      minStock: 100,
      maxStock: 500,
      unitPrice: 3.50,
      totalValue: 525,
      supplier: 'Home Depot',
      location: 'Warehouse A',
      lastRestocked: '2025-01-15',
      status: 'in-stock',
    },
    {
      id: '2',
      name: 'Drywall Sheets (4x8)',
      sku: 'DW-4X8-STD',
      category: 'Drywall',
      quantity: 45,
      minStock: 50,
      maxStock: 200,
      unitPrice: 12.99,
      totalValue: 584.55,
      supplier: 'Lowe\'s',
      location: 'Warehouse A',
      lastRestocked: '2025-01-10',
      status: 'low-stock',
    },
    {
      id: '3',
      name: 'Paint - White (1 Gallon)',
      sku: 'PNT-WHT-1GL',
      category: 'Paint',
      quantity: 0,
      minStock: 20,
      maxStock: 100,
      unitPrice: 35.99,
      totalValue: 0,
      supplier: 'Sherwin-Williams',
      location: 'Warehouse B',
      lastRestocked: '2025-01-05',
      status: 'out-of-stock',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock':
        return 'bg-green-500';
      case 'low-stock':
        return 'bg-yellow-500';
      case 'out-of-stock':
        return 'bg-red-500';
      case 'on-order':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);
  const lowStockItems = items.filter(item => item.status === 'low-stock' || item.status === 'out-of-stock').length;
  const totalItems = items.length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Package className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Inventory Management</h1>
              </div>
              <p className="text-muted-foreground">
                Track materials, supplies, and inventory levels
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
                <span className="text-sm text-muted-foreground">Total Items</span>
                <Package className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{totalItems}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Value</span>
                <CurrencyDollar className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${totalValue.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Low Stock</span>
                <WarningCircle className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{lowStockItems}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">In Stock</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">
                {items.filter(i => i.status === 'in-stock').length}
              </p>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-48">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Lumber">Lumber</SelectItem>
                  <SelectItem value="Drywall">Drywall</SelectItem>
                  <SelectItem value="Paint">Paint</SelectItem>
                  <SelectItem value="Hardware">Hardware</SelectItem>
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
                  <SelectItem value="in-stock">In Stock</SelectItem>
                  <SelectItem value="low-stock">Low Stock</SelectItem>
                  <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                  <SelectItem value="on-order">On Order</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </Card>

        {/* Inventory List */}
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const stockPercentage = (item.quantity / item.maxStock) * 100;
            return (
              <Card key={item.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold">{item.name}</h3>
                      <Badge className={getStatusColor(item.status)}>
                        {item.status}
                      </Badge>
                      <Badge variant="outline">{item.category}</Badge>
                      <span className="text-sm text-muted-foreground">SKU: {item.sku}</span>
                    </div>
                    <div className="grid md:grid-cols-4 gap-4 text-sm mb-4">
                      <div>
                        <span className="text-muted-foreground">Quantity</span>
                        <p className="font-semibold text-lg">
                          {item.quantity} / {item.maxStock}
                        </p>
                        <Progress value={stockPercentage} className="mt-2 h-2" />
                      </div>
                      <div>
                        <span className="text-muted-foreground">Unit Price</span>
                        <p className="font-semibold">${item.unitPrice.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Total Value</span>
                        <p className="font-semibold">${item.totalValue.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Supplier</span>
                        <p className="font-semibold">{item.supplier}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Location: {item.location}</span>
                      <span>Min Stock: {item.minStock}</span>
                      <span>Last Restocked: {new Date(item.lastRestocked).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Trash className="w-4 h-4 text-destructive" />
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
