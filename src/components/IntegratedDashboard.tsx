import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExecutiveDashboard } from './ExecutiveDashboard';
import { FinancialDashboard } from './FinancialDashboard';
import { OperationsDashboard } from './OperationsDashboard';
import { CustomerSuccessDashboard } from './CustomerSuccessDashboard';
import { MarketingDashboard } from './MarketingDashboard';
import { CustomizableDashboardBuilder } from './CustomizableDashboardBuilder';

export function IntegratedDashboard() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="executive" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="executive">Executive</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="customer">Customer Success</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
          <TabsTrigger value="custom">Custom</TabsTrigger>
        </TabsList>
        <TabsContent value="executive" className="mt-6">
          <ExecutiveDashboard />
        </TabsContent>
        <TabsContent value="financial" className="mt-6">
          <FinancialDashboard />
        </TabsContent>
        <TabsContent value="operations" className="mt-6">
          <OperationsDashboard />
        </TabsContent>
        <TabsContent value="customer" className="mt-6">
          <CustomerSuccessDashboard />
        </TabsContent>
        <TabsContent value="marketing" className="mt-6">
          <MarketingDashboard />
        </TabsContent>
        <TabsContent value="custom" className="mt-6">
          <CustomizableDashboardBuilder />
        </TabsContent>
      </Tabs>
    </div>
  );
}

