/**
 * Job Scope Analyzer Pro Component
 * 
 * Analyze photos/videos to understand job scope automatically.
 */

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Camera, CheckCircle } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';
import { toast } from 'sonner';

interface ScopeAnalyzerProProps {
  mediaFiles: File[];
  onAnalysisComplete: (analysis: {
    detectedIssue: string;
    severity: string;
    suggestedService: string;
    complexity: string;
    urgency: string;
    confidence: number;
  }) => void;
}

export function ScopeAnalyzerPro({ mediaFiles, onAnalysisComplete }: ScopeAnalyzerProProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const featureEnabled = isEnabled('job_scope_analyzer_pro');

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      // Call AI analysis API
      const formData = new FormData();
      mediaFiles.forEach(file => formData.append('media', file));

      const response = await fetch('/api/intelligence/scope-analyzer', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setAnalysis(data);
        onAnalysisComplete(data);
        toast.success('Analysis complete!');
      }
    } catch (error) {
      toast.error('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!featureEnabled) {
    return null;
  }

  return (
    <Card className="border-2 border-blue-200 bg-blue-50">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              AI Scope Analyzer
            </h3>
            <p className="text-sm text-gray-600">
              Upload photos/videos to automatically understand the job scope
            </p>
          </div>
        </div>

        {mediaFiles.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">
              {mediaFiles.length} file{mediaFiles.length > 1 ? 's' : ''} ready
            </p>
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze Scope'}
            </Button>
          </div>
        )}

        {analysis && (
          <div className="bg-white rounded-lg p-4 border border-blue-200 space-y-3">
            <div>
              <div className="text-sm text-gray-600">Detected Issue:</div>
              <div className="font-semibold">{analysis.detectedIssue}</div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-xs text-gray-600">Severity</div>
                <Badge>{analysis.severity}</Badge>
              </div>
              <div>
                <div className="text-xs text-gray-600">Complexity</div>
                <Badge>{analysis.complexity}</Badge>
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Suggested Service:</div>
              <div className="font-semibold">{analysis.suggestedService}</div>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <CheckCircle className="w-3 h-3" />
              Confidence: {analysis.confidence}%
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

