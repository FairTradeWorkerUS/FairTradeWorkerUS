import { Info, BookOpen, ArrowRight } from '@phosphor-icons/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useState } from 'react';

interface FeatureExplanationProps {
  title: string;
  description: string;
  features?: string[];
  linkTo?: string;
  linkText?: string;
  defaultOpen?: boolean;
  variant?: 'info' | 'guide' | 'tip';
  className?: string;
}

export function FeatureExplanation({
  title,
  description,
  features,
  linkTo,
  linkText = 'View full guide',
  defaultOpen = false,
  variant = 'info',
  className = ''
}: FeatureExplanationProps) {
  const [open, setOpen] = useState(defaultOpen);

  const variantStyles = {
    info: 'border-primary/20 bg-primary/5',
    guide: 'border-accent/20 bg-accent/5',
    tip: 'border-yellow-500/20 bg-yellow-500/5'
  };

  const variantIcons = {
    info: Info,
    guide: BookOpen,
    tip: Info
  };

  const Icon = variantIcons[variant];

  return (
    <Card className={`${variantStyles[variant]} ${className}`}>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <CardContent className="p-4 cursor-pointer hover:bg-background/50 transition-colors">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-background/50">
                <Icon className="w-5 h-5 text-primary" weight="duotone" />
              </div>
              <div className="flex-1 text-left">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-sm">{title}</h4>
                  <Badge variant="outline" className="text-xs">
                    {variant}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {description}
                </p>
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 px-4">
            <div className="pl-14 space-y-3">
              <p className="text-sm text-muted-foreground">{description}</p>
              {features && features.length > 0 && (
                <ul className="space-y-2">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
              {linkTo && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    if (linkTo.startsWith('#')) {
                      window.location.hash = linkTo;
                    } else if (linkTo.startsWith('http')) {
                      window.open(linkTo, '_blank');
                    } else {
                      window.location.href = linkTo;
                    }
                  }}
                >
                  {linkText}
                  <ArrowRight className="w-3 h-3 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
