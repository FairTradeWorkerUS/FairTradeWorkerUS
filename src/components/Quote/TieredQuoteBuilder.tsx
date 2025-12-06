/**
 * Tiered Quote Builder Component
 * 
 * Let contractors offer three price options (like paint grades, fixture quality, etc.)
 * 
 * Rules:
 * - Contractor creates base quote as normal
 * - "Add tiers" button duplicates quote into three versions
 * - Contractor names each tier and adjusts prices/descriptions
 * - Example: "Basic ($800)" / "Standard ($1,100)" / "Premium ($1,500)"
 * - Homeowner sees all three side-by-side
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Copy, Eye, GripVertical, X } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

export interface QuoteTier {
  id: string;
  name: string;
  description: string;
  price: number;
  items: QuoteTierItem[];
  notes?: string;
}

export interface QuoteTierItem {
  id: string;
  description: string;
  included: boolean;
}

interface TieredQuoteBuilderProps {
  baseQuote?: {
    items: Array<{ id: string; description: string; price: number }>;
    total: number;
  };
  onTiersChange: (tiers: QuoteTier[]) => void;
  onPreview: (tiers: QuoteTier[]) => void;
}

export function TieredQuoteBuilder({
  baseQuote,
  onTiersChange,
  onPreview,
}: TieredQuoteBuilderProps) {
  const [tiers, setTiers] = useState<QuoteTier[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const featureEnabled = isEnabled('tiered_quotes');

  if (!featureEnabled) {
    return null;
  }

  const createTiers = () => {
    if (!baseQuote) {
      toast.error('Please create a base quote first');
      return;
    }

    const baseItems: QuoteTierItem[] = baseQuote.items.map(item => ({
      id: item.id,
      description: item.description,
      included: true,
    }));

    const newTiers: QuoteTier[] = [
      {
        id: 'tier-1',
        name: 'Basic',
        description: 'Essential service with standard materials',
        price: Math.round(baseQuote.total * 0.8),
        items: baseItems.map(item => ({ ...item })),
        notes: '',
      },
      {
        id: 'tier-2',
        name: 'Standard',
        description: 'Recommended option with quality materials',
        price: baseQuote.total,
        items: baseItems.map(item => ({ ...item })),
        notes: '',
      },
      {
        id: 'tier-3',
        name: 'Premium',
        description: 'Top-tier service with premium materials',
        price: Math.round(baseQuote.total * 1.3),
        items: baseItems.map(item => ({ ...item })),
        notes: '',
      },
    ];

    setTiers(newTiers);
    onTiersChange(newTiers);
    setIsCreating(false);
    toast.success('Three tiers created! Customize each one.');
  };

  const updateTier = (tierId: string, field: keyof QuoteTier, value: string | number) => {
    const updated = tiers.map(tier =>
      tier.id === tierId ? { ...tier, [field]: value } : tier
    );
    setTiers(updated);
    onTiersChange(updated);
  };

  const toggleItem = (tierId: string, itemId: string) => {
    const updated = tiers.map(tier => {
      if (tier.id === tierId) {
        return {
          ...tier,
          items: tier.items.map(item =>
            item.id === itemId ? { ...item, included: !item.included } : item
          ),
        };
      }
      return tier;
    });
    setTiers(updated);
    onTiersChange(updated);
  };

  const addItemToTier = (tierId: string) => {
    const updated = tiers.map(tier => {
      if (tier.id === tierId) {
        return {
          ...tier,
          items: [
            ...tier.items,
            {
              id: `item-${Date.now()}`,
              description: '',
              included: true,
            },
          ],
        };
      }
      return tier;
    });
    setTiers(updated);
    onTiersChange(updated);
  };

  const updateItemDescription = (tierId: string, itemId: string, description: string) => {
    const updated = tiers.map(tier => {
      if (tier.id === tierId) {
        return {
          ...tier,
          items: tier.items.map(item =>
            item.id === itemId ? { ...item, description } : item
          ),
        };
      }
      return tier;
    });
    setTiers(updated);
    onTiersChange(updated);
  };

  if (tiers.length === 0 && !isCreating) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-600 mb-4">
            Create three pricing options for your customer to choose from
          </p>
          <Button
            onClick={() => setIsCreating(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Tiers
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (tiers.length === 0 && isCreating) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <p className="text-gray-700">
              This will create three quote options based on your current quote.
            </p>
            <div className="flex gap-2 justify-center">
              <Button
                onClick={createTiers}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Create Tiers
              </Button>
              <Button
                onClick={() => setIsCreating(false)}
                variant="outline"
              >
                Cancel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Tiered Quotes</h3>
        <div className="flex gap-2">
          <Button
            onClick={() => onPreview(tiers)}
            variant="outline"
            size="sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tiers.map((tier, index) => (
          <Card key={tier.id} className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">
                  <Input
                    value={tier.name}
                    onChange={(e) => updateTier(tier.id, 'name', e.target.value)}
                    className="font-semibold border-0 p-0 h-auto text-base"
                    placeholder={`Tier ${index + 1}`}
                  />
                </CardTitle>
                <Badge variant="outline">
                  {index === 0 ? 'Good' : index === 1 ? 'Better' : 'Best'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs text-gray-500">Description</Label>
                <Textarea
                  value={tier.description}
                  onChange={(e) => updateTier(tier.id, 'description', e.target.value)}
                  placeholder="Describe what's included..."
                  rows={2}
                  className="text-sm"
                />
              </div>

              <div>
                <Label className="text-xs text-gray-500">Price</Label>
                <div className="flex items-center gap-1">
                  <span className="text-gray-500">$</span>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tier.price}
                    onChange={(e) => updateTier(tier.id, 'price', parseFloat(e.target.value) || 0)}
                    className="font-semibold text-lg"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-xs text-gray-500">What's Included</Label>
                  <Button
                    onClick={() => addItemToTier(tier.id)}
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add
                  </Button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {tier.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2 p-2 bg-gray-50 rounded"
                    >
                      <input
                        type="checkbox"
                        checked={item.included}
                        onChange={() => toggleItem(tier.id, item.id)}
                        className="mt-1"
                      />
                      <Input
                        value={item.description}
                        onChange={(e) => updateItemDescription(tier.id, item.id, e.target.value)}
                        placeholder="Item description..."
                        className="flex-1 text-sm border-0 bg-transparent p-0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-xs text-gray-500">Tier-Specific Notes (Optional)</Label>
                <Textarea
                  value={tier.notes || ''}
                  onChange={(e) => updateTier(tier.id, 'notes', e.target.value)}
                  placeholder="e.g., Premium includes 25-year warranty paint"
                  rows={2}
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

