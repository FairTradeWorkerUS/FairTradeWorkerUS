import { Question, ArrowRight } from '@phosphor-icons/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useState } from 'react';

interface HelpIconProps {
  content: string | React.ReactNode;
  title?: string;
  linkTo?: string;
  linkText?: string;
  variant?: 'tooltip' | 'popover';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function HelpIcon({ 
  content, 
  title, 
  linkTo, 
  linkText = 'Learn more',
  variant = 'tooltip',
  className = '',
  size = 'sm'
}: HelpIconProps) {
  const [open, setOpen] = useState(false);
  
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  if (variant === 'popover') {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`inline-flex items-center justify-center rounded-full text-primary/70 hover:text-primary hover:bg-primary/10 transition-all cursor-help p-1 ${className}`}
            aria-label="Help"
          >
            <Question className={sizeClasses[size]} weight="duotone" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          {title && (
            <h4 className="font-semibold mb-2">{title}</h4>
          )}
          <div className="text-sm text-muted-foreground mb-3">
            {content}
          </div>
          {linkTo && (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => {
                if (linkTo.startsWith('#')) {
                  window.location.hash = linkTo;
                } else if (linkTo.startsWith('http')) {
                  window.open(linkTo, '_blank');
                } else {
                  window.location.href = linkTo;
                }
                setOpen(false);
              }}
            >
              {linkText}
              <ArrowRight className="w-3 h-3 ml-2" />
            </Button>
          )}
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={`inline-flex items-center justify-center rounded-full text-primary/70 hover:text-primary hover:bg-primary/10 transition-all cursor-help p-1 ${className}`}
            aria-label="Help"
          >
            <Question className={sizeClasses[size]} weight="duotone" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          {title && (
            <div className="font-semibold mb-1">{title}</div>
          )}
          <div className="text-xs">
            {content}
          </div>
          {linkTo && (
            <div className="mt-2 pt-2 border-t">
              <button
                onClick={() => {
                  if (linkTo.startsWith('#')) {
                    window.location.hash = linkTo;
                  } else if (linkTo.startsWith('http')) {
                    window.open(linkTo, '_blank');
                  } else {
                    window.location.href = linkTo;
                  }
                }}
                className="text-xs text-primary hover:underline flex items-center gap-1"
              >
                {linkText}
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
