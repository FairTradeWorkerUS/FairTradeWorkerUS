/**
 * Predictive Maintenance Alerts Component
 * 
 * Predict when home systems will need maintenance.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Calendar, TrendingUp } from 'lucide-react';
import { isEnabled } from '@/lib/feature-flags';

interface MaintenancePrediction {
  id: string;
  systemType: string;
  predictionText: string;
  confidenceScore: number;
  predictedDate: Date;
}

interface PredictiveMaintenanceProps {
  homeownerId: string;
}

export function PredictiveMaintenance({ homeownerId }: PredictiveMaintenanceProps) {
  const [predictions, setPredictions] = useState<MaintenancePrediction[]>([]);

  const featureEnabled = isEnabled('predictive_maintenance');

  useEffect(() => {
    if (!featureEnabled) return;

    const fetchPredictions = async () => {
      try {
        const response = await fetch(`/api/intelligence/maintenance-predictions?homeownerId=${homeownerId}`);
        if (response.ok) {
          const data = await response.json();
          setPredictions(data.predictions || []);
        }
      } catch (error) {
        console.error('Error fetching predictions:', error);
      }
    };

    fetchPredictions();
  }, [homeownerId, featureEnabled]);

  if (!featureEnabled || predictions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600" />
          Maintenance Predictions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {predictions.map((prediction) => (
          <Card key={prediction.id} className="border-2 border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold mb-1">{prediction.systemType}</div>
                  <p className="text-sm text-gray-700 mb-2">{prediction.predictionText}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Calendar className="w-3 h-3" />
                    <span>Predicted: {new Date(prediction.predictedDate).toLocaleDateString()}</span>
                    <Badge variant="outline" className="ml-auto">
                      {prediction.confidenceScore}% confidence
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}

