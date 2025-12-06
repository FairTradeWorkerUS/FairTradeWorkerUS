/**
 * Material Cost Breakdown
 * 
 * Let contractors show exactly what materials cost.
 * Builds trust and reduces "why is this so expensive" questions.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Package } from 'lucide-react';
import { toast } from 'sonner';

export interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
}

interface MaterialListProps {
  jobId: string;
  contractorId: string;
  onMaterialsSet: (materials: MaterialItem[], laborCost: number) => Promise<void>;
}

export function MaterialList({
  jobId,
  contractorId,
  onMaterialsSet,
}: MaterialListProps) {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [laborCost, setLaborCost] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addMaterial = () => {
    const newMaterial: MaterialItem = {
      id: `mat-${Date.now()}`,
      name: '',
      quantity: 1,
      unit: 'each',
      unitPrice: 0,
      total: 0,
    };
    setMaterials([...materials, newMaterial]);
  };

  const removeMaterial = (id: string) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  const updateMaterial = (id: string, field: keyof MaterialItem, value: any) => {
    setMaterials(materials.map(m => {
      if (m.id === id) {
        const updated = { ...m, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updated.total = updated.quantity * updated.unitPrice;
        }
        return updated;
      }
      return m;
    }));
  };

  const materialsTotal = materials.reduce((sum, m) => sum + m.total, 0);
  const labor = parseFloat(laborCost) || 0;
  const grandTotal = materialsTotal + labor;

  const handleSubmit = async () => {
    if (materials.length === 0) {
      toast.error('Please add at least one material');
      return;
    }

    for (const material of materials) {
      if (!material.name || material.unitPrice <= 0) {
        toast.error('Please complete all material fields');
        return;
      }
    }

    if (!laborCost || labor <= 0) {
      toast.error('Please enter a labor cost');
      return;
    }

    setIsSubmitting(true);
    try {
      await onMaterialsSet(materials, labor);
      await trackMaterialBreakdown('created', jobId, contractorId, materialsTotal, labor);
      toast.success('Material breakdown saved!');
    } catch (error) {
      toast.error('Failed to save material breakdown');
      console.error('Material list error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            <CardTitle className="text-lg">Material Cost Breakdown</CardTitle>
          </div>
          <Button
            onClick={addMaterial}
            variant="outline"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Material
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Show homeowners exactly what materials cost. This builds trust and reduces questions.
        </p>

        <div className="space-y-3">
          {materials.map((material) => (
            <div key={material.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-12 md:col-span-4">
                  <Label className="text-xs">Material Name</Label>
                  <Input
                    value={material.name}
                    onChange={(e) => updateMaterial(material.id, 'name', e.target.value)}
                    placeholder="e.g., Shingles, Paint, Tile"
                    className="text-sm"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Label className="text-xs">Quantity</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={material.quantity}
                    onChange={(e) => updateMaterial(material.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="text-sm"
                  />
                </div>
                <div className="col-span-4 md:col-span-2">
                  <Label className="text-xs">Unit</Label>
                  <Input
                    value={material.unit}
                    onChange={(e) => updateMaterial(material.id, 'unit', e.target.value)}
                    placeholder="each, sq ft, etc"
                    className="text-sm"
                  />
                </div>
                <div className="col-span-3 md:col-span-2">
                  <Label className="text-xs">Unit Price</Label>
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-500">$</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={material.unitPrice}
                      onChange={(e) => updateMaterial(material.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="pl-6 text-sm"
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <Button
                    onClick={() => removeMaterial(material.id)}
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
              <div className="mt-2 text-right">
                <span className="text-sm text-gray-600">Total: </span>
                <span className="text-sm font-semibold">${material.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>

        {materials.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No materials added yet</p>
            <Button
              onClick={addMaterial}
              variant="outline"
              size="sm"
              className="mt-2"
            >
              Add Your First Material
            </Button>
          </div>
        )}

        <div className="bg-white rounded-lg p-4 border border-gray-200 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Materials total:</span>
            <span className="text-sm font-medium">${materialsTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <Label htmlFor="labor" className="text-sm">Labor cost:</Label>
            <div className="relative w-32">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-500">$</span>
              <Input
                id="labor"
                type="number"
                min="0"
                step="0.01"
                value={laborCost}
                onChange={(e) => setLaborCost(e.target.value)}
                className="pl-6 text-sm"
              />
            </div>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between items-center">
              <span className="text-base font-semibold">Total:</span>
              <span className="text-lg font-bold">${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || materials.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          size="lg"
        >
          Save Material Breakdown
        </Button>
      </CardContent>
    </Card>
  );
}

// Homeowner view - see material breakdown
interface MaterialListDisplayProps {
  materials: MaterialItem[];
  laborCost: number;
}

export function MaterialListDisplay({
  materials,
  laborCost,
}: MaterialListDisplayProps) {
  const materialsTotal = materials.reduce((sum, m) => sum + m.total, 0);
  const grandTotal = materialsTotal + laborCost;

  return (
    <Card className="border border-gray-200">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          <CardTitle className="text-lg">Cost Breakdown</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">Materials:</p>
          {materials.map((material) => (
            <div
              key={material.id}
              className="flex justify-between items-center text-sm bg-gray-50 rounded p-2"
            >
              <span className="text-gray-700">
                {material.name} ({material.quantity} {material.unit})
              </span>
              <span className="font-medium">${material.total.toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-200 pt-3 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Materials:</span>
            <span className="text-sm font-medium">${materialsTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Labor:</span>
            <span className="text-sm font-medium">${laborCost.toFixed(2)}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 mt-2">
            <div className="flex justify-between items-center">
              <span className="text-base font-semibold">Total:</span>
              <span className="text-lg font-bold">${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackMaterialBreakdown(
  action: 'created' | 'viewed',
  jobId: string,
  contractorId: string,
  materialsTotal: number,
  laborCost: number
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      contractorId,
      materialsTotal,
      laborCost,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `material-breakdown-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'material-breakdown-stats';
    const stats = await window.spark.kv.get(aggregateKey) || {
      withBreakdown: 0,
      withoutBreakdown: 0,
      acceptanceRateWith: 0,
      acceptanceRateWithout: 0,
      disputesWith: 0,
      disputesWithout: 0,
    };

    stats[action === 'created' ? 'withBreakdown' : 'withoutBreakdown']++;

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track material breakdown analytics:', error);
  }
}

