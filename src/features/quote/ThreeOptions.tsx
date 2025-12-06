/**
 * Good / Better / Best Quotes
 * 
 * Let contractors offer three price levels.
 * Homeowner sees all three side by side and must choose one.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Star } from 'lucide-react';
import { toast } from 'sonner';

export interface QuoteOption {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
}

interface ThreeOptionsProps {
  jobId: string;
  contractorId: string;
  onQuoteCreated: (options: QuoteOption[]) => Promise<void>;
}

export function ThreeOptions({
  jobId,
  contractorId,
  onQuoteCreated,
}: ThreeOptionsProps) {
  const [options, setOptions] = useState<QuoteOption[]>([
    { id: '1', name: 'Good', price: 0, description: '', features: [] },
    { id: '2', name: 'Better', price: 0, description: '', features: [] },
    { id: '3', name: 'Best', price: 0, description: '', features: [] },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateOption = (index: number, field: keyof QuoteOption, value: any) => {
    const newOptions = [...options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setOptions(newOptions);
  };

  const addFeature = (optionIndex: number) => {
    const newOptions = [...options];
    newOptions[optionIndex].features.push('');
    setOptions(newOptions);
  };

  const updateFeature = (optionIndex: number, featureIndex: number, value: string) => {
    const newOptions = [...options];
    newOptions[optionIndex].features[featureIndex] = value;
    setOptions(newOptions);
  };

  const handleSubmit = async () => {
    // Validate
    for (const option of options) {
      if (!option.name || option.price <= 0 || !option.description) {
        toast.error(`Please complete all fields for ${option.name} option`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onQuoteCreated(options);
      await trackThreeOptions('created', jobId, contractorId, options);
      toast.success('Three quote options created!');
    } catch (error) {
      toast.error('Failed to create quote options');
      console.error('Three options error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Create Three Quote Options</h3>
        <p className="text-sm text-gray-600">
          Offer three price levels so homeowners can choose what fits their budget.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option, index) => (
          <Card key={option.id} className="border-2">
            <CardHeader>
              <CardTitle className="text-base">
                {option.name} Option
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`name-${index}`}>Name</Label>
                <Input
                  id={`name-${index}`}
                  value={option.name}
                  onChange={(e) => updateOption(index, 'name', e.target.value)}
                  placeholder="e.g., Basic, Standard, Premium"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`price-${index}`}>Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <Input
                    id={`price-${index}`}
                    type="number"
                    step="0.01"
                    min="0"
                    value={option.price || ''}
                    onChange={(e) => updateOption(index, 'price', parseFloat(e.target.value) || 0)}
                    className="pl-7"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`desc-${index}`}>Description</Label>
                <Textarea
                  id={`desc-${index}`}
                  value={option.description}
                  onChange={(e) => updateOption(index, 'description', e.target.value)}
                  placeholder="What's included in this option?"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Features</Label>
                {option.features.map((feature, featureIndex) => (
                  <Input
                    key={featureIndex}
                    value={feature}
                    onChange={(e) => updateFeature(index, featureIndex, e.target.value)}
                    placeholder="Feature description"
                    className="text-sm"
                  />
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => addFeature(index)}
                  className="w-full text-xs"
                >
                  + Add Feature
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        size="lg"
      >
        Create Three Options
      </Button>
    </div>
  );
}

// Homeowner view - select one of three options
interface ThreeOptionsDisplayProps {
  options: QuoteOption[];
  onSelect: (optionId: string) => Promise<void>;
}

export function ThreeOptionsDisplay({
  options,
  onSelect,
}: ThreeOptionsDisplayProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSelect = async (optionId: string) => {
    setSelectedId(optionId);
    setIsProcessing(true);
    try {
      await onSelect(optionId);
      await trackThreeOptions('selected', '', '', options, optionId);
      toast.success('Quote option selected!');
    } catch (error) {
      toast.error('Failed to select option');
      console.error('Three options select error:', error);
      setSelectedId(null);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Choose Your Option</h3>
        <p className="text-sm text-gray-600">
          Select the option that best fits your needs and budget.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((option) => (
          <Card
            key={option.id}
            className={`cursor-pointer transition-all ${
              selectedId === option.id
                ? 'border-2 border-blue-500 bg-blue-50/50'
                : 'border hover:border-gray-300'
            }`}
            onClick={() => !isProcessing && handleSelect(option.id)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{option.name}</CardTitle>
                {selectedId === option.id && (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-2xl font-bold">${option.price.toFixed(2)}</div>
              
              <p className="text-sm text-gray-600">{option.description}</p>

              {option.features.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-700">Includes:</p>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {option.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <Star className="w-3 h-3 mt-0.5 text-blue-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                className={`w-full ${
                  selectedId === option.id
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                }`}
                disabled={isProcessing}
              >
                {selectedId === option.id ? 'Selected' : 'Select This Option'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedId && (
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <p className="text-sm text-blue-800">
            You've selected the <strong>{options.find(o => o.id === selectedId)?.name}</strong> option.
            Click "Accept Quote" to proceed.
          </p>
        </div>
      )}
    </div>
  );
}

// Analytics tracking
async function trackThreeOptions(
  action: 'created' | 'selected',
  jobId: string,
  contractorId: string,
  options: QuoteOption[],
  selectedId?: string
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      contractorId,
      options: options.map(o => ({ id: o.id, name: o.name, price: o.price })),
      selectedId,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `three-options-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'three-options-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      created: 0,
      selected: 0,
      goodSelected: 0,
      betterSelected: 0,
      bestSelected: 0,
      averageRevenue: 0,
      decisionTime: [],
    };

    stats[action === 'created' ? 'created' : 'selected']++;
    if (action === 'selected' && selectedId) {
      const selectedOption = options.find(o => o.id === selectedId);
      if (selectedOption) {
        if (selectedOption.name.toLowerCase().includes('good')) stats.goodSelected++;
        else if (selectedOption.name.toLowerCase().includes('better')) stats.betterSelected++;
        else if (selectedOption.name.toLowerCase().includes('best')) stats.bestSelected++;
      }
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track three options analytics:', error);
  }
}

