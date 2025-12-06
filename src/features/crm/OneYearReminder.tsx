/**
 * One Year Check-in Reminder
 * 
 * Remind contractors to follow up with past customers.
 * Suggest they reach out and optionally include a discount or gift card.
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Calendar, MessageSquare, Gift, Send } from 'lucide-react';
import { toast } from 'sonner';

interface OneYearReminderProps {
  reminder: ReminderData;
  onSend: (message: ReminderMessage) => Promise<void>;
  onDismiss: () => void;
}

export interface ReminderData {
  id: string;
  jobId: string;
  customerName: string;
  customerEmail: string;
  jobTitle: string;
  completedDate: Date;
  jobType: string;
}

export interface ReminderMessage {
  reminderId: string;
  message: string;
  includeDiscount: boolean;
  discountAmount?: number;
  includeGiftCard: boolean;
  giftCardAmount?: number;
  giftCardType?: string;
}

const GIFT_CARD_COST = 5;
const DEFAULT_DISCOUNT = 10;

export function OneYearReminder({
  reminder,
  onSend,
  onDismiss,
}: OneYearReminderProps) {
  const [message, setMessage] = useState(
    `Hi ${reminder.customerName},\n\nIt's been 1 year since we completed your ${reminder.jobTitle}. How's everything holding up? We'd love to hear from you!\n\nIf you need any maintenance or have questions, feel free to reach out.`
  );
  const [includeDiscount, setIncludeDiscount] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(DEFAULT_DISCOUNT.toString());
  const [includeGiftCard, setIncludeGiftCard] = useState(false);
  const [giftCardType, setGiftCardType] = useState('starbucks');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error('Please write a message');
      return;
    }

    setIsSending(true);
    try {
      const reminderMessage: ReminderMessage = {
        reminderId: reminder.id,
        message: message.trim(),
        includeDiscount,
        discountAmount: includeDiscount ? parseFloat(discountAmount) : undefined,
        includeGiftCard,
        giftCardAmount: includeGiftCard ? GIFT_CARD_COST : undefined,
        giftCardType: includeGiftCard ? giftCardType : undefined,
      };

      await onSend(reminderMessage);
      await trackOneYearReminder('sent', reminder.jobId, includeDiscount, includeGiftCard);
      toast.success('Check-in message sent!');
    } catch (error) {
      toast.error('Failed to send message');
      console.error('One year reminder error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const oneYearAgo = new Date(reminder.completedDate);
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() + 1);

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <CardTitle className="text-lg">1 Year Check-in Reminder</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-medium mb-2">
            It's been 1 year since the {reminder.jobTitle} job
          </p>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Customer:</strong> {reminder.customerName}</p>
            <p><strong>Job Type:</strong> {reminder.jobType}</p>
            <p><strong>Completed:</strong> {reminder.completedDate.toLocaleDateString()}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="message">Check-in Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Write a friendly check-in message..."
            />
          </div>

          <div className="space-y-3 border-t pt-3">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="discount" className="text-sm font-medium">
                  Include discount for repeat business
                </Label>
                <p className="text-xs text-gray-500">
                  Offer a small discount to encourage repeat bookings
                </p>
              </div>
              <Switch
                id="discount"
                checked={includeDiscount}
                onCheckedChange={setIncludeDiscount}
              />
            </div>

            {includeDiscount && (
              <div className="ml-4">
                <Label htmlFor="discount-amount" className="text-xs">Discount Amount ($)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                  <input
                    id="discount-amount"
                    type="number"
                    min="0"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="gift-card" className="text-sm font-medium">
                  Include $5 gift card (${GIFT_CARD_COST})
                </Label>
                <p className="text-xs text-gray-500">
                  Send a small gift card as a thank you
                </p>
              </div>
              <Switch
                id="gift-card"
                checked={includeGiftCard}
                onCheckedChange={setIncludeGiftCard}
              />
            </div>

            {includeGiftCard && (
              <div className="ml-4">
                <Label htmlFor="gift-card-type" className="text-xs">Gift Card Type</Label>
                <select
                  id="gift-card-type"
                  value={giftCardType}
                  onChange={(e) => setGiftCardType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                >
                  <option value="starbucks">Starbucks</option>
                  <option value="amazon">Amazon</option>
                  <option value="visa">Visa (Universal)</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {(includeDiscount || includeGiftCard) && (
          <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
            <p className="text-xs text-yellow-800">
              <strong>Cost:</strong> {includeGiftCard ? `$${GIFT_CARD_COST} for gift card` : 'Free'}
              {includeDiscount && ' + discount applied to next booking'}
            </p>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            onClick={handleSend}
            disabled={isSending || !message.trim()}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            <Send className="w-4 h-4 mr-2" />
            Send Check-in Message
          </Button>
          <Button
            onClick={onDismiss}
            disabled={isSending}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            Dismiss
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          This is not automatic. You choose to send each reminder.
        </p>
      </CardContent>
    </Card>
  );
}

// Analytics tracking
async function trackOneYearReminder(
  action: 'shown' | 'sent' | 'dismissed',
  jobId: string,
  includedDiscount: boolean,
  includedGiftCard: boolean
): Promise<void> {
  try {
    const data = {
      action,
      jobId,
      includedDiscount,
      includedGiftCard,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `one-year-reminder-${jobId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'one-year-reminder-stats';
    const stats: any = await window.spark.kv.get(aggregateKey) || {
      shown: 0,
      sent: 0,
      dismissed: 0,
      withDiscount: 0,
      withGiftCard: 0,
      repeatBookings: 0,
    };

    stats[action]++;
    if (action === 'sent') {
      if (includedDiscount) stats.withDiscount++;
      if (includedGiftCard) stats.withGiftCard++;
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track one year reminder analytics:', error);
  }
}

