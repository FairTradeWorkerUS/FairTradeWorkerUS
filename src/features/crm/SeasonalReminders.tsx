/**
 * Seasonal Reminders
 * 
 * Help contractors reach out to past customers at the right time.
 * AC customer? Remind in spring. Gutter customer? Remind in fall.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, MessageSquare, Send, Leaf, Snowflake, Sun } from 'lucide-react';
import { toast } from 'sonner';

export interface SeasonalReminder {
  id: string;
  customerName: string;
  customerEmail: string;
  jobType: string;
  serviceCategory: string;
  lastServiceDate: Date;
  suggestedMessage: string;
  season: 'spring' | 'summer' | 'fall' | 'winter';
}

interface SeasonalRemindersProps {
  contractorId: string;
  onSend: (reminders: SeasonalReminder[], message: string) => Promise<void>;
}

const SEASONAL_MESSAGES: Record<string, Record<string, string>> = {
  spring: {
    ac: "Spring is here! Time for your annual AC tune-up to keep your system running efficiently all summer.",
    hvac: "Spring maintenance time! Let's make sure your HVAC system is ready for the warmer months ahead.",
    general: "Spring is the perfect time for home maintenance. How can we help you prepare for the season?",
  },
  summer: {
    general: "Summer is here! Is your home ready? We're here to help with any maintenance needs.",
  },
  fall: {
    gutters: "Fall is here! Time to clean those gutters before winter. Let's make sure water flows away from your home.",
    roofing: "Before winter arrives, let's make sure your roof is in top shape. Fall is the perfect time for inspections.",
    general: "Fall maintenance time! Let's prepare your home for the colder months ahead.",
  },
  winter: {
    heating: "Winter is here! Make sure your heating system is working efficiently. We can help with tune-ups and repairs.",
    hvac: "Stay warm this winter! Let's make sure your heating system is ready for the cold months.",
    general: "Winter maintenance is important. How can we help keep your home comfortable?",
  },
};

export function SeasonalReminders({
  contractorId,
  onSend,
}: SeasonalRemindersProps) {
  const [reminders, setReminders] = useState<SeasonalReminder[]>([]);
  const [selectedReminders, setSelectedReminders] = useState<Set<string>>(new Set());
  const [customMessage, setCustomMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadSeasonalReminders();
  }, []);

  const loadSeasonalReminders = async () => {
    setIsLoading(true);
    try {
      // In production, fetch from API based on current season and past jobs
      const currentSeason = getCurrentSeason();
      const mockReminders: SeasonalReminder[] = [
        {
          id: '1',
          customerName: 'John Smith',
          customerEmail: 'john@example.com',
          jobType: 'AC Installation',
          serviceCategory: 'ac',
          lastServiceDate: new Date('2024-03-15'),
          suggestedMessage: SEASONAL_MESSAGES[currentSeason].ac || SEASONAL_MESSAGES[currentSeason].general,
          season: currentSeason,
        },
        {
          id: '2',
          customerName: 'Sarah Johnson',
          customerEmail: 'sarah@example.com',
          jobType: 'Gutter Cleaning',
          serviceCategory: 'gutters',
          lastServiceDate: new Date('2023-10-20'),
          suggestedMessage: SEASONAL_MESSAGES[currentSeason].gutters || SEASONAL_MESSAGES[currentSeason].general,
          season: currentSeason,
        },
      ];
      setReminders(mockReminders);
    } catch (error) {
      console.error('Failed to load seasonal reminders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentSeason = (): 'spring' | 'summer' | 'fall' | 'winter' => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
  };

  const toggleReminder = (id: string) => {
    const newSelected = new Set(selectedReminders);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedReminders(newSelected);
  };

  const handleSend = async () => {
    if (selectedReminders.size === 0) {
      toast.error('Please select at least one customer');
      return;
    }

    const message = customMessage.trim() || reminders[0]?.suggestedMessage || '';
    if (!message) {
      toast.error('Please write a message');
      return;
    }

    setIsSending(true);
    try {
      const selected = reminders.filter(r => selectedReminders.has(r.id));
      await onSend(selected, message);
      await trackSeasonalReminders('sent', contractorId, selected.length);
      toast.success(`Sent to ${selected.length} customer${selected.length !== 1 ? 's' : ''}!`);
      setSelectedReminders(new Set());
      setCustomMessage('');
    } catch (error) {
      toast.error('Failed to send messages');
      console.error('Seasonal reminders error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const getSeasonIcon = (season: string) => {
    switch (season) {
      case 'spring': return <Leaf className="w-4 h-4 text-green-600" />;
      case 'summer': return <Sun className="w-4 h-4 text-yellow-600" />;
      case 'fall': return <Leaf className="w-4 h-4 text-orange-600" />;
      case 'winter': return <Snowflake className="w-4 h-4 text-blue-600" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600">Loading seasonal reminders...</p>
        </CardContent>
      </Card>
    );
  }

  if (reminders.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-600">
            No customers due for seasonal check-ins right now.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          <CardTitle className="text-lg">Seasonal Reminders</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Customers who might benefit from seasonal maintenance based on past work.
        </p>

        <div className="space-y-3">
          {reminders.map((reminder) => (
            <Card
              key={reminder.id}
              className={`border ${
                selectedReminders.has(reminder.id) ? 'border-blue-500 bg-blue-50/50' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={selectedReminders.has(reminder.id)}
                    onCheckedChange={() => toggleReminder(reminder.id)}
                  />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      {getSeasonIcon(reminder.season)}
                      <div>
                        <p className="font-medium text-sm">{reminder.customerName}</p>
                        <p className="text-xs text-gray-500">{reminder.jobType}</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-700">{reminder.suggestedMessage}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          <Label htmlFor="custom-message">Customize Message (Optional)</Label>
          <Textarea
            id="custom-message"
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            rows={4}
            placeholder="Customize the message for all selected customers..."
            className="mt-1"
          />
        </div>

        <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
          <p className="text-xs text-blue-800">
            <strong>Note:</strong> Only contacts customers who said OK to marketing messages.
          </p>
        </div>

        <Button
          onClick={handleSend}
          disabled={isSending || selectedReminders.size === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          size="lg"
        >
          <Send className="w-4 h-4 mr-2" />
          Send to {selectedReminders.size} Selected
        </Button>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackSeasonalReminders(
  action: 'shown' | 'sent',
  contractorId: string,
  count: number
): Promise<void> {
  try {
    const data = {
      action,
      contractorId,
      count,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `seasonal-reminders-${contractorId}-${Date.now()}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'seasonal-reminders-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      shown: 0,
      sent: 0,
      totalSent: 0,
      bookingsFromReminders: 0,
      unsubscribeRate: 0,
    };

    stats[action === 'shown' ? 'shown' : 'sent']++;
    if (action === 'sent') {
      stats.totalSent += count;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track seasonal reminders analytics:', error);
  }
}

