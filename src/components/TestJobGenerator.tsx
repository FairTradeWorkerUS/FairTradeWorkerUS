import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Sparkle, Briefcase, CurrencyDollar } from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { dataStore } from '@/lib/store';
import type { Job, UrgencyLevel } from '@/lib/types';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

interface TestJobGeneratorProps {
  onJobsCreated?: (count: number) => void;
}

const JOB_SCALES = [
  { label: 'Small ($1K - $10K)', min: 1000, max: 10000, count: 5 },
  { label: 'Medium ($10K - $20K)', min: 10000, max: 20000, count: 3 },
  { label: 'Large ($20K - $50K)', min: 20000, max: 50000, count: 2 },
  { label: 'Extra Large ($50K+)', min: 50000, max: 150000, count: 1 },
];

const URGENCY_LEVELS: UrgencyLevel[] = ['normal', 'urgent', 'emergency'];
const STATES = ['CA', 'TX', 'FL', 'NY', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];

export function TestJobGenerator({ onJobsCreated }: TestJobGeneratorProps) {
  const [selectedScale, setSelectedScale] = useState<string>('small');
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyLevel>('normal');
  const [selectedState, setSelectedState] = useState<string>('CA');
  const [customCount, setCustomCount] = useState<string>('1');
  const [generating, setGenerating] = useState(false);

  const generateJobTitle = (scale: typeof JOB_SCALES[0], index: number) => {
    const titles = {
      small: ['Bathroom Faucet Repair', 'Gutter Cleaning', 'Deck Staining', 'Window Screen Replacement', 'Door Handle Installation'],
      medium: ['Kitchen Cabinet Refacing', 'Bathroom Tile Installation', 'Deck Construction', 'Siding Repair', 'HVAC System Upgrade'],
      large: ['Full Kitchen Remodel', 'Master Bathroom Renovation', 'Roof Replacement', 'Home Addition', 'Whole House Renovation'],
      'extra-large': ['Complete Home Renovation', 'Multi-Story Addition', 'Commercial Building Renovation', 'Luxury Home Remodel'],
    };
    const scaleKey = scale.label.includes('Small') ? 'small' :
                     scale.label.includes('Medium') ? 'medium' :
                     scale.label.includes('Large') ? 'large' : 'extra-large';
    return titles[scaleKey]?.[index % titles[scaleKey].length] || `Test Job ${index + 1}`;
  };

  const generateJobDescription = (title: string) => {
    return `Professional ${title.toLowerCase()} service needed. Looking for experienced contractor with excellent reviews. Project requires attention to detail and quality craftsmanship.`;
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const scale = JOB_SCALES.find(s => s.label.toLowerCase().includes(selectedScale)) || JOB_SCALES[0];
      const count = parseInt(customCount) || scale.count;
      const jobs: Job[] = [];

      for (let i = 0; i < count; i++) {
        const min = scale.min;
        const max = scale.max;
        const estimatedCost = {
          min: Math.floor(Math.random() * (max - min) + min),
          max: Math.floor(Math.random() * (max - min) + min) + (max - min) * 0.2,
        };

        const cities = {
          CA: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
          TX: ['Houston', 'Dallas', 'Austin', 'San Antonio'],
          FL: ['Miami', 'Tampa', 'Orlando', 'Jacksonville'],
          NY: ['New York', 'Buffalo', 'Rochester', 'Albany'],
          IL: ['Chicago', 'Aurora', 'Naperville', 'Rockford'],
          PA: ['Philadelphia', 'Pittsburgh', 'Allentown', 'Erie'],
          OH: ['Columbus', 'Cleveland', 'Cincinnati', 'Toledo'],
          GA: ['Atlanta', 'Augusta', 'Columbus', 'Savannah'],
          NC: ['Charlotte', 'Raleigh', 'Greensboro', 'Durham'],
          MI: ['Detroit', 'Grand Rapids', 'Warren', 'Sterling Heights'],
        };

        const cityList = cities[selectedState as keyof typeof cities] || ['City'];
        const city = cityList[Math.floor(Math.random() * cityList.length)];

        const job: Job = {
          id: uuidv4(),
          title: generateJobTitle(scale, i),
          description: generateJobDescription(generateJobTitle(scale, i)),
          status: 'posted',
          homeownerId: 'test-homeowner',
          urgency: selectedUrgency,
          estimatedCost,
          address: {
            street: `${Math.floor(Math.random() * 9999)} Test Street`,
            city,
            state: selectedState,
            zip: `${Math.floor(Math.random() * 90000) + 10000}`,
            lat: 0,
            lng: 0,
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          bids: [],
          messages: [],
          milestones: [],
        };

        jobs.push(job);
        await dataStore.saveJob(job);
      }

      toast.success(`Generated ${count} test job${count !== 1 ? 's' : ''} successfully!`);
      onJobsCreated?.(count);
    } catch (error) {
      console.error('Failed to generate test jobs:', error);
      toast.error('Failed to generate test jobs');
    } finally {
      setGenerating(false);
    }
  };

  const selectedScaleData = JOB_SCALES.find(s => s.label.toLowerCase().includes(selectedScale)) || JOB_SCALES[0];

  return (
    <Card style={{ backgroundColor: 'var(--card)' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle className="w-5 h-5 text-yellow-500" />
          Test Job Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label>Job Scale</Label>
            <Select value={selectedScale} onValueChange={setSelectedScale}>
              <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Small ($1K - $10K)</SelectItem>
                <SelectItem value="medium">Medium ($10K - $20K)</SelectItem>
                <SelectItem value="large">Large ($20K - $50K)</SelectItem>
                <SelectItem value="extra-large">Extra Large ($50K+)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Urgency</Label>
            <Select value={selectedUrgency} onValueChange={(v) => setSelectedUrgency(v as UrgencyLevel)}>
              <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="emergency">Emergency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>State</Label>
            <Select value={selectedState} onValueChange={setSelectedState}>
              <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATES.map(state => (
                  <SelectItem key={state} value={state}>{state}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Number of Jobs</Label>
          <Input
            type="number"
            value={customCount}
            onChange={(e) => setCustomCount(e.target.value)}
            placeholder={`Default: ${selectedScaleData.count}`}
            min="1"
            max="20"
            style={{ backgroundColor: 'var(--background)' }}
          />
        </div>

        <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
          <CurrencyDollar className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Estimated range: ${selectedScaleData.min.toLocaleString()} - ${selectedScaleData.max.toLocaleString()}
          </span>
        </div>

        <PushableButton
          onClick={handleGenerate}
          color="#008bf8"
          className="w-full"
          disabled={generating}
        >
          {generating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Generating...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Generate {customCount || selectedScaleData.count} Test Job{customCount !== '1' ? 's' : ''}
            </>
          )}
        </PushableButton>
      </CardContent>
    </Card>
  );
}

