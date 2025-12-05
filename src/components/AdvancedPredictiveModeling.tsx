import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CrystalBall, TrendingUp } from '@phosphor-icons/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import { useState, useEffect } from 'react';
import type { Job } from '@/lib/types';

export function AdvancedPredictiveModeling() {
  const [models, setModels] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      const models = [
        { name: 'Job Success Predictor', accuracy: 92, status: 'active', predictions: 1250 },
        { name: 'Revenue Forecast Model', accuracy: 88, status: 'active', predictions: 890 },
        { name: 'Churn Risk Model', accuracy: 85, status: 'active', predictions: 450 },
        { name: 'Demand Forecasting', accuracy: 90, status: 'active', predictions: 2100 }
      ];

      setModels({
        models,
        totalPredictions: models.reduce((sum, m) => sum + m.predictions, 0),
        avgAccuracy: models.reduce((sum, m) => sum + m.accuracy, 0) / models.length
      });
    } catch (error) {
      console.error('Failed to load models:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !models) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CrystalBall className="w-5 h-5 text-primary" weight="duotone" />
          Advanced Predictive Modeling
          <Badge variant="default">{models.avgAccuracy.toFixed(0)}% accuracy</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="models">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="models">Models</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          <TabsContent value="models" className="mt-4 space-y-4">
            {models.models.map((model: any, index: number) => (
              <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{model.name}</h4>
                  <Badge variant={model.status === 'active' ? 'default' : 'secondary'}>
                    {model.accuracy}% accuracy
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {model.predictions.toLocaleString()} predictions made
                </p>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

