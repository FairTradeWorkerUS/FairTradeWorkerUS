import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  FileText,
  Lightbulb,
  Sparkle,
  CheckCircle,
  X,
  ArrowRight,
  Copy
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface MessageTemplate {
  id: string;
  title: string;
  category: 'greeting' | 'follow-up' | 'question' | 'closure' | 'professional';
  content: string;
  variables?: string[];
  useCount?: number;
}

const messageTemplates: MessageTemplate[] = [
  {
    id: '1',
    title: 'Professional Greeting',
    category: 'greeting',
    content: 'Hello! I saw your job posting for {{jobTitle}} and I\'m very interested. I have extensive experience in {{serviceCategory}} and would love to discuss how I can help with your project.',
    variables: ['jobTitle', 'serviceCategory'],
    useCount: 124
  },
  {
    id: '2',
    title: 'Quick Question',
    category: 'question',
    content: 'Hi! I have a quick question about your project: {{question}}? This will help me provide you with the most accurate estimate.',
    variables: ['question'],
    useCount: 89
  },
  {
    id: '3',
    title: 'Availability Check',
    category: 'follow-up',
    content: 'Thank you for considering my bid! I wanted to let you know that I\'m available to start on {{startDate}} and can complete the work within {{timeline}}. Feel free to reach out if you have any questions!',
    variables: ['startDate', 'timeline'],
    useCount: 67
  },
  {
    id: '4',
    title: 'Professional Follow-up',
    category: 'follow-up',
    content: 'I wanted to follow up on my bid for {{jobTitle}}. I\'m happy to discuss any questions or concerns you might have. I\'m committed to delivering high-quality work and excellent communication throughout the project.',
    variables: ['jobTitle'],
    useCount: 145
  },
  {
    id: '5',
    title: 'Thank You Message',
    category: 'closure',
    content: 'Thank you for choosing me for your {{jobTitle}} project! I\'m excited to work with you and will ensure everything is completed to your satisfaction. I\'ll keep you updated throughout the process.',
    variables: ['jobTitle'],
    useCount: 203
  },
  {
    id: '6',
    title: 'Project Inquiry',
    category: 'professional',
    content: 'I came across your project and it aligns perfectly with my expertise in {{serviceCategory}}. I\'d appreciate the opportunity to discuss your vision and provide a detailed proposal. When would be a good time for a brief conversation?',
    variables: ['serviceCategory'],
    useCount: 112
  }
];

interface MessageTemplatesProps {
  onSelectTemplate?: (template: MessageTemplate) => void;
  showPreview?: boolean;
}

export function MessageTemplates({ onSelectTemplate, showPreview = true }: MessageTemplatesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedTemplate, setExpandedTemplate] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = ['all', 'greeting', 'follow-up', 'question', 'closure', 'professional'];

  const filteredTemplates = selectedCategory === 'all'
    ? messageTemplates
    : messageTemplates.filter(t => t.category === selectedCategory);

  const handleCopy = (template: MessageTemplate) => {
    navigator.clipboard.writeText(template.content);
    setCopiedId(template.id);
    toast.success('Template copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
    onSelectTemplate?.(template);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'greeting': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'follow-up': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      case 'question': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20';
      case 'closure': return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'professional': return 'bg-primary/10 text-primary border-primary/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" weight="duotone" />
          Message Templates
          <Badge variant="secondary" className="ml-2">
            {messageTemplates.length} templates
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="capitalize"
            >
              {category === 'all' ? 'All Categories' : category.replace('-', ' ')}
            </Button>
          ))}
        </div>

        {/* Templates List */}
        <div className="space-y-3">
          {filteredTemplates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 rounded-lg border ${getCategoryColor(template.category)} cursor-pointer hover:shadow-md transition-all`}
              onClick={() => setExpandedTemplate(expandedTemplate === template.id ? null : template.id)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{template.title}</h4>
                    <Badge variant="outline" className="text-xs capitalize">
                      {template.category.replace('-', ' ')}
                    </Badge>
                    {template.useCount && template.useCount > 100 && (
                      <Badge variant="secondary" className="text-xs flex items-center gap-1">
                        <Sparkle className="w-3 h-3" />
                        Popular
                      </Badge>
                    )}
                  </div>
                  {expandedTemplate === template.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 space-y-3"
                    >
                      <div className="p-3 bg-background/50 rounded-lg border border-border/50">
                        <p className="text-sm whitespace-pre-wrap">{template.content}</p>
                        {template.variables && template.variables.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-border/50">
                            <p className="text-xs text-muted-foreground mb-1">Variables:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.variables.map(variable => (
                                <Badge key={variable} variant="outline" className="text-xs">
                                  {`{{${variable}}}`}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopy(template);
                          }}
                          className="flex-1"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          {copiedId === template.id ? 'Copied!' : 'Copy Template'}
                        </Button>
                        {onSelectTemplate && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectTemplate(template);
                            }}
                          >
                            Use Template
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  )}
                  {expandedTemplate !== template.id && (
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.content}
                    </p>
                  )}
                </div>
                {template.useCount && (
                  <div className="text-xs text-muted-foreground whitespace-nowrap">
                    {template.useCount} uses
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tips */}
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" weight="duotone" />
            <div>
              <p className="text-sm font-medium text-primary mb-1">Pro Tip</p>
              <p className="text-xs text-muted-foreground">
                Personalize templates by replacing variables with specific details. Templates help maintain professionalism while saving time.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

