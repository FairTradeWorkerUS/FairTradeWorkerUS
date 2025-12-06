/**
 * Review Reply Helper
 * 
 * Help contractors respond to reviews quickly.
 * Suggests replies based on review content.
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, MessageSquare, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import { toast } from 'sonner';

export interface Review {
  id: string;
  jobId: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

interface ReplyHelperProps {
  review: Review;
  contractorId: string;
  onReply: (reply: string) => Promise<void>;
}

export function ReplyHelper({
  review,
  contractorId,
  onReply,
}: ReplyHelperProps) {
  const [reply, setReply] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Generate suggested reply
  const suggestedReply = generateSuggestedReply(review);

  useEffect(() => {
    setReply(suggestedReply);
  }, [review]);

  const handleSend = async () => {
    if (!reply.trim()) {
      toast.error('Please write a reply');
      return;
    }

    setIsSending(true);
    try {
      await onReply(reply.trim());
      await trackReviewReply('sent', review.id, contractorId, review.rating);
      toast.success('Reply sent!');
    } catch (error) {
      toast.error('Failed to send reply');
      console.error('Review reply error:', error);
    } finally {
      setIsSending(false);
    }
  };

  const isPositiveReview = review.rating >= 4;

  return (
    <Card className={`border-2 ${isPositiveReview ? 'border-green-200 bg-green-50/50' : 'border-orange-200 bg-orange-50/50'}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className={`w-5 h-5 ${isPositiveReview ? 'text-green-600' : 'text-orange-600'}`} />
            <CardTitle className="text-lg">New Review</CardTitle>
          </div>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < review.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="font-medium text-sm">{review.customerName}</p>
              <p className="text-xs text-gray-500">
                {review.createdAt.toLocaleDateString()}
              </p>
            </div>
            {isPositiveReview ? (
              <ThumbsUp className="w-5 h-5 text-green-600" />
            ) : (
              <ThumbsDown className="w-5 h-5 text-orange-600" />
            )}
          </div>
          <p className="text-sm text-gray-700">{review.comment}</p>
        </div>

        <div>
          <Label htmlFor="reply">Your Reply</Label>
          <Textarea
            id="reply"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            placeholder="Write your reply..."
            className="mt-1"
          />
          {suggestedReply && (
            <p className="text-xs text-gray-500 mt-1">
              Suggested reply shown above. Feel free to edit it.
            </p>
          )}
        </div>

        {!isPositiveReview && (
          <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
            <p className="text-xs text-orange-800">
              <strong>Tips for responding:</strong>
            </p>
            <ul className="text-xs text-orange-700 mt-1 space-y-1 list-disc list-inside">
              <li>Thank them for the feedback</li>
              <li>Acknowledge their concerns</li>
              <li>Offer to discuss further offline</li>
              <li>Stay professional and courteous</li>
            </ul>
          </div>
        )}

        <Button
          onClick={handleSend}
          disabled={isSending || !reply.trim()}
          className={`w-full ${isPositiveReview ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'} text-white`}
          size="lg"
        >
          <Send className="w-4 h-4 mr-2" />
          Send Reply
        </Button>
      </CardContent>
    </Card>
  );
}

function generateSuggestedReply(review: Review): string {
  if (review.rating >= 4) {
    return `Thanks so much, ${review.customerName}! We really appreciate your kind words and are so glad you're happy with the work. It was a pleasure working with you!`;
  } else if (review.rating === 3) {
    return `Thank you for your feedback, ${review.customerName}. We'd love to discuss your experience further and see how we can improve. Please reach out to us directly so we can address your concerns.`;
  } else {
    return `Thank you for your feedback, ${review.customerName}. We're sorry to hear about your experience and take your concerns seriously. We'd appreciate the opportunity to discuss this with you directly and make things right. Please contact us at your convenience.`;
  }
}

// Analytics tracking
async function trackReviewReply(
  action: 'shown' | 'sent' | 'ignored',
  reviewId: string,
  contractorId: string,
  rating: number
): Promise<void> {
  try {
    const data = {
      action,
      reviewId,
      contractorId,
      rating,
      timestamp: new Date().toISOString(),
    };

    const analyticsKey = `review-reply-${reviewId}`;
    await window.spark.kv.set(analyticsKey, data);

    const aggregateKey = 'review-reply-stats';
    const stats = await window.spark.kv.get(aggregateKey) || {
      shown: 0,
      replied: 0,
      ignored: 0,
      averageReplyTime: 0,
      ratingImprovement: 0,
    };

    stats[action]++;
    if (action === 'sent') {
      // Track reply time (in production, calculate from review.createdAt)
    }

    await window.spark.kv.set(aggregateKey, stats);
  } catch (error) {
    console.error('Failed to track review reply analytics:', error);
  }
}

