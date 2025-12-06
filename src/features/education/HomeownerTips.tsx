/**
 * Homeowner Tips
 * 
 * Teach homeowners how to take care of their stuff.
 * Send helpful maintenance tips after a job is done.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, BookOpen, Calendar } from 'lucide-react';

interface HomeownerTipsProps {
  jobId: string;
  jobType: string;
  serviceCategory: string;
  onBookMaintenance: () => void;
}

interface MaintenanceTip {
  id: string;
  title: string;
  description: string;
  frequency: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const TIPS_BY_CATEGORY: Record<string, MaintenanceTip[]> = {
  roofing: [
    {
      id: '1',
      title: 'Inspect Your Roof Twice a Year',
      description: 'Check for missing or damaged shingles, especially after storms. Look for signs of wear around vents and chimneys.',
      frequency: 'Every 6 months',
      difficulty: 'easy',
    },
    {
      id: '2',
      title: 'Clean Your Gutters',
      description: 'Keep gutters clear of leaves and debris to prevent water damage. Check them in spring and fall.',
      frequency: 'Twice a year',
      difficulty: 'easy',
    },
    {
      id: '3',
      title: 'Trim Overhanging Branches',
      description: 'Keep tree branches at least 6 feet away from your roof to prevent damage from falling branches.',
      frequency: 'As needed',
      difficulty: 'medium',
    },
  ],
  hvac: [
    {
      id: '1',
      title: 'Change Air Filters Regularly',
      description: 'Replace your HVAC filters every 1-3 months to keep your system running efficiently and improve air quality.',
      frequency: 'Every 1-3 months',
      difficulty: 'easy',
    },
    {
      id: '2',
      title: 'Schedule Annual Tune-ups',
      description: 'Have a professional service your HVAC system once a year to catch problems early and maintain efficiency.',
      frequency: 'Once a year',
      difficulty: 'easy',
    },
    {
      id: '3',
      title: 'Keep Vents Clear',
      description: 'Make sure furniture and curtains don\'t block air vents. This helps your system work more efficiently.',
      frequency: 'Ongoing',
      difficulty: 'easy',
    },
  ],
  plumbing: [
    {
      id: '1',
      title: 'Check for Leaks Regularly',
      description: 'Look under sinks and around toilets for signs of leaks. Early detection saves money and prevents damage.',
      frequency: 'Monthly',
      difficulty: 'easy',
    },
    {
      id: '2',
      title: 'Don\'t Pour Grease Down Drains',
      description: 'Grease can clog pipes. Let it cool and dispose of it in the trash instead.',
      frequency: 'Always',
      difficulty: 'easy',
    },
    {
      id: '3',
      title: 'Know Where Your Main Shut-off Valve Is',
      description: 'In case of emergency, you need to know how to turn off your water quickly.',
      frequency: 'One-time setup',
      difficulty: 'easy',
    },
  ],
  general: [
    {
      id: '1',
      title: 'Keep Up with Regular Maintenance',
      description: 'Regular maintenance prevents bigger problems and saves money in the long run.',
      frequency: 'Varies by system',
      difficulty: 'easy',
    },
    {
      id: '2',
      title: 'Document Your Work',
      description: 'Keep receipts and records of all maintenance and repairs. This helps with warranties and future work.',
      frequency: 'Ongoing',
      difficulty: 'easy',
    },
  ],
};

export function HomeownerTips({
  jobId,
  jobType,
  serviceCategory,
  onBookMaintenance,
}: HomeownerTipsProps) {
  const [tips] = useState<MaintenanceTip[]>(() => {
    return TIPS_BY_CATEGORY[serviceCategory] || TIPS_BY_CATEGORY.general;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">Maintenance Tips</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium mb-1">
            You got {jobType} done! Here's how to keep it working great:
          </p>
        </div>

        <div className="space-y-3">
          {tips.map((tip) => (
            <Card key={tip.id} className="border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-sm">{tip.title}</h4>
                  <span className={`text-xs px-2 py-1 rounded ${getDifficultyColor(tip.difficulty)}`}>
                    {tip.difficulty}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{tip.description}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  <span>{tip.frequency}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-sm text-gray-700 mb-3">
            Need help with maintenance? Book your contractor for a follow-up visit.
          </p>
          <Button
            onClick={onBookMaintenance}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Book Maintenance Visit
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          These tips are automatically sent 1 week after your job is completed.
        </p>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackHomeownerTips(
  action: 'sent' | 'opened' | 'maintenance_booked',
  jobId: string
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `homeowner-tips-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'homeowner-tips-stats';
    const stats = await window.spark.kv.get(aggregateKey) || {
      sent: 0,
      opened: 0,
      maintenanceBookings: 0,
      customerSatisfaction: 0,
    };

    stats[action === 'sent' ? 'sent' : action === 'opened' ? 'opened' : 'maintenanceBookings']++;

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track homeowner tips analytics:', error);
  }
}

