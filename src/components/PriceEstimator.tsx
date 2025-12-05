import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calculator,
  MapPin,
  Ruler,
  CurrencyDollar,
  Info,
  TrendingUp,
  CheckCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface EstimateResult {
  low: number;
  high: number;
  average: number;
  labor: number;
  materials: number;
  breakdown: {
    category: string;
    cost: number;
  }[];
}

export function PriceEstimator() {
  const [serviceType, setServiceType] = useState('');
  const [location, setLocation] = useState('');
  const [projectSize, setProjectSize] = useState('');
  const [urgency, setUrgency] = useState('normal');
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);

  const serviceTypes = [
    'Roofing',
    'Plumbing',
    'Electrical',
    'HVAC',
    'Flooring',
    'Painting',
    'Kitchen Remodel',
    'Bathroom Remodel',
    'Deck/Patio',
    'Windows/Doors',
  ];

  const projectSizes = [
    { value: 'small', label: 'Small (< 100 sq ft)', multiplier: 0.7 },
    { value: 'medium', label: 'Medium (100-500 sq ft)', multiplier: 1.0 },
    { value: 'large', label: 'Large (500-1000 sq ft)', multiplier: 1.5 },
    { value: 'extra-large', label: 'Extra Large (> 1000 sq ft)', multiplier: 2.2 },
  ];

  const regionalMultipliers: Record<string, number> = {
    'california': 1.3,
    'new-york': 1.25,
    'texas': 0.9,
    'florida': 0.95,
    'illinois': 1.1,
    'default': 1.0,
  };

  const basePrices: Record<string, number> = {
    'Roofing': 8000,
    'Plumbing': 2500,
    'Electrical': 3500,
    'HVAC': 5500,
    'Flooring': 4500,
    'Painting': 3000,
    'Kitchen Remodel': 25000,
    'Bathroom Remodel': 12000,
    'Deck/Patio': 8500,
    'Windows/Doors': 6000,
  };

  const calculateEstimate = () => {
    if (!serviceType || !location || !projectSize) {
      return;
    }

    setLoading(true);

    // Simulate API call
    setTimeout(() => {
      const basePrice = basePrices[serviceType] || 5000;
      const sizeMultiplier = projectSizes.find(s => s.value === projectSize)?.multiplier || 1.0;
      const regionMultiplier = regionalMultipliers[location.toLowerCase()] || regionalMultipliers['default'];
      const urgencyMultiplier = urgency === 'emergency' ? 1.5 : urgency === 'urgent' ? 1.2 : 1.0;

      const adjustedPrice = basePrice * sizeMultiplier * regionMultiplier * urgencyMultiplier;
      const labor = adjustedPrice * 0.6;
      const materials = adjustedPrice * 0.4;

      const breakdown = [
        { category: 'Labor', cost: labor },
        { category: 'Materials', cost: materials * 0.7 },
        { category: 'Permits & Fees', cost: adjustedPrice * 0.05 },
        { category: 'Overhead', cost: adjustedPrice * 0.1 },
      ];

      setEstimate({
        low: adjustedPrice * 0.85,
        high: adjustedPrice * 1.15,
        average: adjustedPrice,
        labor,
        materials,
        breakdown,
      });

      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Calculator className="w-12 h-12 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Price Estimator</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Get instant price estimates for your home improvement project
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <Card className="p-6">
            <h2 className="text-2xl font-bold mb-6">Project Details</h2>
            <div className="space-y-6">
              <div>
                <Label htmlFor="service">Service Type</Label>
                <Select value={serviceType} onValueChange={setServiceType}>
                  <SelectTrigger id="service">
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypes.map((service) => (
                      <SelectItem key={service} value={service}>
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger id="location">
                    <SelectValue placeholder="Select your state" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="california">California</SelectItem>
                    <SelectItem value="texas">Texas</SelectItem>
                    <SelectItem value="florida">Florida</SelectItem>
                    <SelectItem value="new-york">New York</SelectItem>
                    <SelectItem value="illinois">Illinois</SelectItem>
                    <SelectItem value="default">Other States</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="size">Project Size</Label>
                <Select value={projectSize} onValueChange={setProjectSize}>
                  <SelectTrigger id="size">
                    <SelectValue placeholder="Select project size" />
                  </SelectTrigger>
                  <SelectContent>
                    {projectSizes.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="urgency">Urgency</Label>
                <Select value={urgency} onValueChange={setUrgency}>
                  <SelectTrigger id="urgency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal (2-4 weeks)</SelectItem>
                    <SelectItem value="urgent">Urgent (1-2 weeks)</SelectItem>
                    <SelectItem value="emergency">Emergency (&lt; 1 week)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <PushableButton
                onClick={calculateEstimate}
                size="lg"
                color="#008bf8"
                className="w-full"
                disabled={!serviceType || !location || !projectSize || loading}
              >
                {loading ? 'Calculating...' : 'Get Estimate'}
              </PushableButton>
            </div>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Estimates are based on average market rates and may vary based on specific project requirements, 
                  contractor selection, and local market conditions.
                </p>
              </div>
            </div>
          </Card>

          {/* Results */}
          <div>
            {estimate ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <Card className="p-6 bg-primary/5">
                  <h2 className="text-2xl font-bold mb-4">Estimated Cost Range</h2>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-muted-foreground">Low Estimate</span>
                        <span className="text-2xl font-bold text-green-600">
                          ${estimate.low.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-muted-foreground">Average Estimate</span>
                        <span className="text-3xl font-bold text-primary">
                          ${estimate.average.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">High Estimate</span>
                        <span className="text-2xl font-bold text-orange-600">
                          ${estimate.high.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Cost Breakdown</h3>
                  <div className="space-y-3">
                    {estimate.breakdown.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span>{item.category}</span>
                        <span className="font-semibold">${item.cost.toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t pt-3 flex items-center justify-between font-bold text-lg">
                      <span>Total Estimated Cost</span>
                      <span className="text-primary">${estimate.average.toLocaleString()}</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    <h3 className="text-xl font-bold">Market Insights</h3>
                  </div>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Based on {location} market rates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Includes labor, materials, and permits</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Actual costs may vary ±15%</span>
                    </div>
                  </div>
                </Card>

                <PushableButton size="lg" color="#008bf8" className="w-full">
                  Get Quotes from Contractors
                </PushableButton>
              </motion.div>
            ) : (
              <Card className="p-12 text-center">
                <Calculator className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No Estimate Yet</h3>
                <p className="text-muted-foreground">
                  Fill out the form to get an instant price estimate for your project
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
