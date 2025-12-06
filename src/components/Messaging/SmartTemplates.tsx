/**
 * Smart Message Templates Component
 * 
 * Help contractors respond quickly with professional messages.
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Sparkles } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface SmartTemplatesProps {
  messageType?: 'quote_followup' | 'scheduling' | 'on_way' | 'completion' | 'review_request' | 'payment_reminder';
  customerName?: string;
  jobType?: string;
  onSelectTemplate: (template: string) => void;
}

const TEMPLATES = {
  quote_followup: "Hi {name}, just following up on the quote I sent. Any questions?",
  scheduling: "Hi {name}, I have availability on {date}. Would that work for you?",
  on_way: "Hi {name}, I'm on my way! Should arrive around {time}.",
  completion: "Thanks for choosing me for your {job_type}. The work is complete!",
  review_request: "Hi {name}, I'd love to hear how the {job_type} turned out. Would you mind leaving a review?",
  payment_reminder: "Hi {name}, just a friendly reminder about the invoice for your {job_type}.",
};

export function SmartTemplates({
  messageType,
  customerName,
  jobType,
  onSelectTemplate,
}: SmartTemplatesProps) {
  const [expanded, setExpanded] = useState(false);

  const featureEnabled = isEnabled('smart_templates');

  if (!featureEnabled) {
    return null;
  }

  const getSuggestedTemplates = () => {
    if (messageType && TEMPLATES[messageType]) {
      return [messageType];
    }
    return Object.keys(TEMPLATES).slice(0, 3);
  };

  const formatTemplate = (key: string, template: string) => {
    return template
      .replace('{name}', customerName || 'there')
      .replace('{job_type}', jobType || 'project')
      .replace('{date}', 'this week')
      .replace('{time}', '30 minutes');
  };

  const suggested = getSuggestedTemplates();

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-4 h-4 text-blue-600" />
        <span className="text-sm font-medium text-gray-700">Quick Replies</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {suggested.map((key) => {
          const template = TEMPLATES[key as keyof typeof TEMPLATES];
          const formatted = formatTemplate(key, template);
          
          return (
            <Button
              key={key}
              variant="outline"
              size="sm"
              onClick={() => onSelectTemplate(formatted)}
              className="text-xs"
            >
              {formatted.length > 40 ? formatted.substring(0, 40) + '...' : formatted}
            </Button>
          );
        })}
        {!expanded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(true)}
            className="text-xs"
          >
            More...
          </Button>
        )}
      </div>
      {expanded && (
        <div className="pt-2 border-t space-y-2">
          {Object.entries(TEMPLATES).map(([key, template]) => {
            if (suggested.includes(key)) return null;
            const formatted = formatTemplate(key, template);
            return (
              <Button
                key={key}
                variant="outline"
                size="sm"
                onClick={() => onSelectTemplate(formatted)}
                className="w-full text-xs justify-start"
              >
                {formatted}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}

