import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wrench,
  Plus,
  Pencil,
  Trash,
  CheckCircle,
  WarningCircle,
  Calendar,
  CurrencyDollar,
  Tag,
  MagnifyingGlass,
  SlidersHorizontal,
  Download,
  Upload,
  FileText
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';

interface Equipment {
  id: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  condition: 'excellent' | 'good' | 'fair' | 'poor';
  status: 'available' | 'in-use' | 'maintenance' | 'retired';
  location: string;
  maintenanceSchedule: 'monthly' | 'quarterly' | 'annually' | 'as-needed';
  lastMaintenance: string;
  nextMaintenance: string;
  warrantyExpiry?: string;
  notes: string;
}

export function EquipmentInventory() {
  const [equipment, setEquipment] = useState<Equipment[]>([
    {
      id: '1',
      name: 'Power Drill Set',
      category: 'Power Tools',
      brand: 'DeWalt',
      model: 'DCD791',
      serialNumber: 'DW-2024-001',
      purchaseDate: '2024-06-15',
      purchasePrice: 289.99,
      currentValue: 220.00,
      condition: 'excellent',
      status: 'available',
      location: 'Main Truck',
      maintenanceSchedule: 'quarterly',
      lastMaintenance: '2024-12-01',
      nextMaintenance: '2025-03-01',
      notes: 'Regular use, well maintained',
    },
    {
      id: '2',
      name: 'Table Saw',
      category: 'Power Tools',
      brand: 'Bosch',
      model: '4100-09',
      serialNumber: 'BS-2023-045',
      purchaseDate: '2023-08-20',
      purchasePrice: 599.99,
      currentValue: 450.00,
      condition: 'good',
      status: 'in-use',
      location: 'Job Site - Austin',
      maintenanceSchedule: 'annually',
      lastMaintenance: '2024-08-20',
      nextMaintenance: '2025-08-20',
      warrantyExpiry: '2026-08-20',
      notes: 'Currently on Johnson project',
    },
    {
      id: '3',
      name: 'Pickup Truck',
      category: 'Vehicle',
      brand: 'Ford',
      model: 'F-150',
      serialNumber: 'VIN-2022-123',
      purchaseDate: '2022-03-10',
      purchasePrice: 35000,
      currentValue: 28000,
      condition: 'good',
      status: 'available',
      location: 'Main Yard',
      maintenanceSchedule: 'monthly',
      lastMaintenance: '2025-01-05',
      nextMaintenance: '2025-02-05',
      notes: 'Regular oil changes, tires rotated',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const categories = ['all', 'Power Tools', 'Hand Tools', 'Vehicle', 'Safety Equipment', 'Other'];

  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalValue = equipment.reduce((sum, item) => sum + item.currentValue, 0);
  const availableCount = equipment.filter(item => item.status === 'available').length;
  const maintenanceDue = equipment.filter(item => {
    const nextMaintenance = new Date(item.nextMaintenance);
    const today = new Date();
    const daysUntil = Math.ceil((nextMaintenance.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil <= 30 && daysUntil >= 0;
  }).length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Equipment Inventory"
              description="Track and manage all your tools, equipment, and vehicles. Monitor maintenance schedules, track locations, and manage warranties."
              features={[
                "Track all equipment with details (brand, model, serial number)",
                "Monitor equipment status (available, in-use, maintenance)",
                "Schedule and track maintenance",
                "Track equipment location and condition",
                "Manage warranties and purchase information"
              ]}
              linkTo="#help"
              linkText="Learn about equipment management"
              variant="info"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Wrench className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Equipment Inventory</h1>
                  <HelpIcon
                    content="Track all your tools, equipment, and vehicles. Monitor maintenance, track locations, and manage warranties."
                    title="Equipment Inventory"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Track and manage all your equipment, tools, and vehicles
              </p>
            </div>
            <PushableButton
              onClick={() => {
                setShowAddForm(true);
                setEditingId(null);
              }}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Equipment
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Items</span>
                <HelpIcon
                  content="Total number of equipment items in your inventory across all categories."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Wrench className="w-5 h-5 text-primary" />
                <p className="text-2xl font-bold">{equipment.length}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Value</span>
                <HelpIcon
                  content="Total current value of all equipment in your inventory. Useful for insurance and asset tracking."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CurrencyDollar className="w-5 h-5 text-green-500" />
                <p className="text-2xl font-bold">${totalValue.toLocaleString()}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Available</span>
                <HelpIcon
                  content="Number of equipment items currently available for use (not in use or in maintenance)."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CheckCircle className="w-5 h-5 text-blue-500" />
                <p className="text-2xl font-bold">{availableCount}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Maintenance Due</span>
                <HelpIcon
                  content="Equipment items that need maintenance soon. Schedule maintenance to keep equipment in good condition."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <WarningCircle className="w-5 h-5 text-yellow-500" />
                <p className="text-2xl font-bold">{maintenanceDue}</p>
              </div>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search equipment..."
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
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </SelectItem>
                  ))}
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
                  <SelectItem value="available">Available</SelectItem>
                  <SelectItem value="in-use">In Use</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="retired">Retired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </Card>

        {/* Equipment List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEquipment.map((item) => (
            <Card key={item.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1">{item.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {item.brand} {item.model}
                  </p>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge
                      className={
                        item.status === 'available'
                          ? 'bg-green-500'
                          : item.status === 'in-use'
                          ? 'bg-blue-500'
                          : item.status === 'maintenance'
                          ? 'bg-yellow-500'
                          : 'bg-gray-500'
                      }
                    >
                      {item.status}
                    </Badge>
                    <Badge variant="outline">{item.condition}</Badge>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setEditingId(item.id);
                      setShowAddForm(true);
                    }}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEquipment(equipment.filter(e => e.id !== item.id))}
                  >
                    <Trash className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Serial Number</span>
                  <span className="font-semibold">{item.serialNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-semibold">{item.location}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Purchase Price</span>
                  <span className="font-semibold">${item.purchasePrice.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Current Value</span>
                  <span className="font-semibold text-green-600">
                    ${item.currentValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Next Maintenance</span>
                  <span className="font-semibold">
                    {new Date(item.nextMaintenance).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {item.warrantyExpiry && (
                <div className="mb-4 p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Warranty Expires</span>
                    <span className="font-semibold">
                      {new Date(item.warrantyExpiry).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              <PushableButton size="sm" color="#008bf8" className="w-full">
                View Details
              </PushableButton>
            </Card>
          ))}
        </div>

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-background rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  {editingId ? 'Edit Equipment' : 'Add Equipment'}
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingId(null);
                  }}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Equipment Name</Label>
                    <Input id="name" placeholder="Power Drill Set" />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select>
                      <SelectTrigger id="category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.filter(c => c !== 'all').map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="brand">Brand</Label>
                    <Input id="brand" placeholder="DeWalt" />
                  </div>
                  <div>
                    <Label htmlFor="model">Model</Label>
                    <Input id="model" placeholder="DCD791" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="serial">Serial Number</Label>
                    <Input id="serial" placeholder="DW-2024-001" />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" placeholder="Main Truck" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="purchase-date">Purchase Date</Label>
                    <Input id="purchase-date" type="date" />
                  </div>
                  <div>
                    <Label htmlFor="purchase-price">Purchase Price</Label>
                    <Input id="purchase-price" type="number" placeholder="0.00" />
                  </div>
                  <div>
                    <Label htmlFor="current-value">Current Value</Label>
                    <Input id="current-value" type="number" placeholder="0.00" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Select>
                      <SelectTrigger id="condition">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select>
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="in-use">In Use</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                        <SelectItem value="retired">Retired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" rows={3} placeholder="Additional notes..." />
                </div>

                <div className="flex gap-4">
                  <PushableButton size="lg" color="#008bf8" className="flex-1">
                    {editingId ? 'Update' : 'Add'} Equipment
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
