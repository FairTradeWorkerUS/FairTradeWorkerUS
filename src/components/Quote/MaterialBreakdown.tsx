/**
 * Material Cost Breakdown Component
 * 
 * Let contractors show exactly where the money goes (builds trust, reduces "why so expensive" questions).
 * 
 * Rules:
 * - In quote builder, contractor adds materials as line items
 * - Each item: Name, Quantity, Unit cost, Total
 * - Can mark items as "pass-through" (no markup) or "markup included"
 * - Final quote shows: Materials subtotal, Labor subtotal, Total
 * - Homeowner sees the split
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Package, Wrench, DollarSign } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

export interface MaterialItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  hasMarkup: boolean;
  total: number;
}

interface MaterialBreakdownProps {
  materials: MaterialItem[];
  onMaterialsChange: (materials: MaterialItem[]) => void;
  laborSubtotal: number;
  showToHomeowner?: boolean;
}

export function MaterialBreakdown({
  materials,
  onMaterialsChange,
  laborSubtotal,
  showToHomeowner = true,
}: MaterialBreakdownProps) {
  const featureEnabled = isEnabled('material_cost_breakdown');

  if (!featureEnabled) {
    return null;
  }

  const addMaterial = () => {
    const newMaterial: MaterialItem = {
      id: Date.now().toString(),
      name: '',
      quantity: 1,
      unit: 'ea',
      unitPrice: 0,
      hasMarkup: true,
      total: 0,
    };
    onMaterialsChange([...materials, newMaterial]);
  };

  const removeMaterial = (id: string) => {
    onMaterialsChange(materials.filter(m => m.id !== id));
  };

  const updateMaterial = (id: string, field: keyof MaterialItem, value: string | number | boolean) => {
    onMaterialsChange(
      materials.map(m => {
        if (m.id === id) {
          const updated = { ...m, [field]: value };
          if (field === 'quantity' || field === 'unitPrice') {
            updated.total = updated.quantity * updated.unitPrice;
          }
          return updated;
        }
        return m;
      })
    );
  };

  const materialsSubtotal = materials.reduce((sum, m) => sum + m.total, 0);
  const total = materialsSubtotal + laborSubtotal;
  const materialsPercent = total > 0 ? Math.round((materialsSubtotal / total) * 100) : 0;
  const laborPercent = total > 0 ? Math.round((laborSubtotal / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          Material Cost Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!showToHomeowner && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <Label htmlFor="show-breakdown" className="text-sm font-medium">
              Show breakdown to homeowner
            </Label>
            <Switch
              id="show-breakdown"
              checked={showToHomeowner}
              onCheckedChange={(checked) => {
                // This would be handled by parent component
              }}
            />
          </div>
        )}

        {/* Materials List */}
        <div className="space-y-3">
          {materials.map((material) => (
            <div
              key={material.id}
              className="p-3 border rounded-lg space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 space-y-2">
                  <Input
                    placeholder="Material name"
                    value={material.name}
                    onChange={(e) => updateMaterial(material.id, 'name', e.target.value)}
                    className="font-medium"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <Label className="text-xs text-gray-500">Quantity</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={material.quantity}
                        onChange={(e) => updateMaterial(material.id, 'quantity', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Unit</Label>
                      <Input
                        value={material.unit}
                        onChange={(e) => updateMaterial(material.id, 'unit', e.target.value)}
                        placeholder="ea"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Unit Price</Label>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4 text-gray-400" />
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={material.unitPrice}
                          onChange={(e) => updateMaterial(material.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMaterial(material.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={material.hasMarkup}
                    onCheckedChange={(checked) => updateMaterial(material.id, 'hasMarkup', checked)}
                  />
                  <Label className="text-xs text-gray-600">
                    {material.hasMarkup ? 'Markup included' : 'Pass-through'}
                  </Label>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">
                    ${material.total.toFixed(2)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {material.quantity} {material.unit} × ${material.unitPrice.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {!showToHomeowner && (
          <Button
            onClick={addMaterial}
            variant="outline"
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Material
          </Button>
        )}

        {/* Summary */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <Package className="w-4 h-4" />
              Materials Subtotal
            </span>
            <span className="font-semibold">${materialsSubtotal.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              Labor Subtotal
            </span>
            <span className="font-semibold">${laborSubtotal.toFixed(2)}</span>
          </div>
          <div className="pt-2 border-t">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">Total</span>
              <span className="text-lg font-bold">${total.toFixed(2)}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Badge variant="outline">Materials: {materialsPercent}%</Badge>
              <Badge variant="outline">Labor: {laborPercent}%</Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

