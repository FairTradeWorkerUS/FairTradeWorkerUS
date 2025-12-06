/**
 * Language Translation Component
 * 
 * Real-time translation for communication across languages.
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Languages, Globe } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface TranslationProps {
  originalText: string;
  originalLanguage: string;
  targetLanguage: string;
  onTranslate: (text: string, targetLang: string) => Promise<string>;
}

export function Translation({
  originalText,
  originalLanguage,
  targetLanguage,
  onTranslate,
}: TranslationProps) {
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const featureEnabled = isEnabled('language_translation');

  React.useEffect(() => {
    if (featureEnabled && originalText && originalLanguage !== targetLanguage) {
      setIsTranslating(true);
      onTranslate(originalText, targetLanguage)
        .then(setTranslatedText)
        .catch(console.error)
        .finally(() => setIsTranslating(false));
    }
  }, [originalText, originalLanguage, targetLanguage, featureEnabled, onTranslate]);

  if (!featureEnabled) {
    return <div>{originalText}</div>;
  }

  if (originalLanguage === targetLanguage) {
    return <div>{originalText}</div>;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-xs">
          <Globe className="w-3 h-3 mr-1" />
          Translated
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowOriginal(!showOriginal)}
          className="h-6 text-xs"
        >
          {showOriginal ? 'Show translation' : 'Show original'}
        </Button>
      </div>
      <div className="text-sm">
        {isTranslating ? (
          <div className="text-gray-500">Translating...</div>
        ) : (
          <div>{showOriginal ? originalText : (translatedText || originalText)}</div>
        )}
      </div>
    </div>
  );
}

