/**
 * Smart Reply Component
 * 
 * Help contractors respond to homeowner messages quickly with good answers.
 * 
 * Rules:
 * - When contractor opens a message thread
 * - Analyze the message (simple keyword detection, not heavy AI)
 * - Suggest 3 quick replies based on message type
 * - Contractor taps to use, or ignores and types their own
 */

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Sparkles } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface SmartReplyProps {
  messageContent: string;
  onSelectReply: (reply: string) => void;
  contractorId: string;
}

interface ReplySuggestion {
  text: string;
  category: string;
}

export function SmartReply({
  messageContent,
  onSelectReply,
  contractorId,
}: SmartReplyProps) {
  const [suggestions, setSuggestions] = useState<ReplySuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const featureEnabled = isEnabled('smart_reply');

  useEffect(() => {
    if (!featureEnabled || !messageContent.trim()) {
      setSuggestions([]);
      return;
    }

    const generateSuggestions = async () => {
      setIsLoading(true);
      try {
        // Simple keyword-based detection (not heavy AI)
        const content = messageContent.toLowerCase();
        const detectedCategory = detectMessageCategory(content);
        const baseReplies = getBaseReplies(detectedCategory);

        // Try to personalize with contractor's past templates
        const personalizedReplies = await personalizeReplies(
          baseReplies,
          contractorId,
          detectedCategory
        );

        setSuggestions(personalizedReplies.slice(0, 3));
      } catch (error) {
        console.error('Error generating suggestions:', error);
        // Fallback to base replies
        const content = messageContent.toLowerCase();
        const detectedCategory = detectMessageCategory(content);
        setSuggestions(getBaseReplies(detectedCategory).slice(0, 3));
      } finally {
        setIsLoading(false);
      }
    };

    generateSuggestions();
  }, [messageContent, contractorId, featureEnabled]);

  if (!featureEnabled || suggestions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-blue-600" />
        <span className="text-sm font-medium text-blue-900">Quick Replies</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {isLoading ? (
          <div className="text-sm text-gray-500">Generating suggestions...</div>
        ) : (
          suggestions.map((suggestion, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              onClick={() => onSelectReply(suggestion.text)}
              className="text-xs bg-white hover:bg-blue-50 border-blue-200"
            >
              {suggestion.text}
            </Button>
          ))
        )}
      </div>
    </div>
  );
}

function detectMessageCategory(content: string): string {
  if (content.includes('time') && (content.includes('arrive') || content.includes('when'))) {
    return 'arrival_time';
  }
  if (content.includes('how long') || content.includes('duration') || content.includes('take')) {
    return 'duration';
  }
  if (content.includes('cheaper') || content.includes('price') || content.includes('cost') || content.includes('discount')) {
    return 'pricing';
  }
  if (content.includes('include') || content.includes('what') || content.includes('scope')) {
    return 'scope';
  }
  if (content.includes('schedule') || content.includes('available') || content.includes('when can')) {
    return 'scheduling';
  }
  return 'general';
}

function getBaseReplies(category: string): ReplySuggestion[] {
  const replies: Record<string, ReplySuggestion[]> = {
    arrival_time: [
      {
        text: "I'll be there between [X] and [X]. I'll text when I'm 15 minutes away.",
        category: 'arrival_time',
      },
      {
        text: "I'm running about [X] minutes behind. I'll update you with a new ETA shortly.",
        category: 'arrival_time',
      },
    ],
    duration: [
      {
        text: "Based on similar jobs, I estimate [X] hours. I'll update you if anything changes.",
        category: 'duration',
      },
      {
        text: "This typically takes [X] hours. I'll keep you posted on progress.",
        category: 'duration',
      },
    ],
    pricing: [
      {
        text: "I'd be happy to review the quote together. Can we schedule a quick call?",
        category: 'pricing',
      },
      {
        text: "The price reflects [X]. I'm happy to discuss options that might work better for your budget.",
        category: 'pricing',
      },
    ],
    scope: [
      {
        text: "Great question! This includes [X, Y, Z]. Let me know if you'd like me to add anything.",
        category: 'scope',
      },
      {
        text: "The quote covers [X]. I can provide a detailed breakdown if helpful.",
        category: 'scope',
      },
    ],
    scheduling: [
      {
        text: "I have availability [X]. Would any of those times work for you?",
        category: 'scheduling',
      },
      {
        text: "Let me check my calendar and get back to you with available slots today.",
        category: 'scheduling',
      },
    ],
    general: [
      {
        text: "Thanks for reaching out! I'll get back to you shortly.",
        category: 'general',
      },
      {
        text: "I appreciate your message. Let me look into this and respond with details.",
        category: 'general',
      },
    ],
  };

  return replies[category] || replies.general;
}

async function personalizeReplies(
  baseReplies: ReplySuggestion[],
  contractorId: string,
  category: string
): Promise<ReplySuggestion[]> {
  try {
    // Fetch contractor's past templates for this category
    const response = await fetch(`/api/smart-reply/templates?contractorId=${contractorId}&category=${category}`);
    if (response.ok) {
      const data = await response.json();
      if (data.templates && data.templates.length > 0) {
        // Use contractor's personalized templates if available
        return data.templates.map((t: any) => ({
          text: t.template_text,
          category: t.template_key,
        }));
      }
    }
  } catch (error) {
    console.error('Error fetching personalized templates:', error);
  }

  return baseReplies;
}

