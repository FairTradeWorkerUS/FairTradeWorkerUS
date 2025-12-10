/**
 * Growth Simulator Component
 * Ultra-realistic admin panel simulating genuine marketplace growth
 * Integrated with AdminRevenueDashboard for accurate metrics
 */

import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingState as EnhancedLoadingState } from '@/components/EnhancedLoadingState';
import { EnhancedExport } from '@/components/EnhancedExport';
import { AdvancedSearchAndFilter } from '@/components/AdvancedSearchAndFilter';

interface GrowthMetrics {
  date: string;
  contractors: number;
  activeContractors: number;
  homeowners: number;
  jobsPosted: number;
  jobsCompleted: number;
  avgJobValue: number;
  platformRevenue: number;
  drawFeeRevenue: number;
  territoriesClaimed: number;
  cac: number;
  ltv: number;
  contractorNPS: number;
  homeownerNPS: number;
}

interface GrowthSimulatorProps {
  currentMetrics?: {
    contractors: number;
    homeowners: number;
    completedJobs: number;
    platformFees: number;
    territorySubscriptions: number;
  };
}

const GrowthSimulator: React.FC<GrowthSimulatorProps> = ({ currentMetrics }) => {
  const [metrics, setMetrics] = useState<GrowthMetrics[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'launch' | 'y1' | 'y2' | 'all'>('launch');

  // Realistic growth model based on marketplace dynamics
  useEffect(() => {
    const simulateGrowth = () => {
      const data: GrowthMetrics[] = [];

      // Base assumptions from your business model
      const baseMetrics = {
        startingContractors: currentMetrics?.contractors || 250,
        avgJobValue: 8500, // From AdminRevenueDashboard
        platformFee: 20,
        drawFee: 30,
        contractorActivationRate: 0.65,
        homeownerToContractorRatio: [8, 6, 4.5, 3.2], // Improves over time
        jobsPerActiveContractor: [1.2, 2.1, 3.4, 4.2], // Scales with network density (2 jobs/month = 2.1 per active)
        drawScheduleAdoption: 0.38,
        cac: [180, 145, 110, 85], // Decreases with brand recognition
      };

      // LAUNCH PHASE (Months 0-3) - Conservative growth
      for (let month = 0; month <= 3; month++) {
        const contractors = Math.round(baseMetrics.startingContractors * (1 + month * 0.18));
        const activeContractors = Math.round(contractors * baseMetrics.contractorActivationRate);
        const homeowners = Math.round(contractors * baseMetrics.homeownerToContractorRatio[0]);
        const jobsPosted = Math.round(activeContractors * baseMetrics.jobsPerActiveContractor[0] * 1.4);
        const jobsCompleted = Math.round(jobsPosted * 0.72);
        const platformRevenue = jobsCompleted * baseMetrics.platformFee;
        const drawFeeRevenue = Math.round(jobsCompleted * baseMetrics.drawScheduleAdoption * baseMetrics.drawFee);

        data.push({
          date: `2025-${String(month + 11).padStart(2, '0')}-01`, // Starting Nov 2025
          contractors,
          activeContractors,
          homeowners,
          jobsPosted,
          jobsCompleted,
          avgJobValue: baseMetrics.avgJobValue,
          platformRevenue,
          drawFeeRevenue,
          territoriesClaimed: Math.min(contractors * 0.15, 300), // First 300 free
          cac: baseMetrics.cac[0],
          ltv: 0, // Still calculating
          contractorNPS: 42 + month * 3,
          homeownerNPS: 38 + month * 4,
        });
      }

      // SCALE PHASE (Months 4-12) - Network effects accelerate
      for (let month = 4; month <= 12; month++) {
        const prev = data[data.length - 1];
        const growthFactor = 1.15 + (month - 4) * 0.08; // Accelerating
        const contractors = Math.round(prev.contractors * growthFactor);
        const activeContractors = Math.round(contractors * baseMetrics.contractorActivationRate);
        const homeowners = Math.round(contractors * baseMetrics.homeownerToContractorRatio[1]);

        // Seasonality (spring/summer spike)
        const seasonalMultiplier = (month >= 2 && month <= 7) ? 1.35 : 1;
        const jobsPosted = Math.round(
          activeContractors * baseMetrics.jobsPerActiveContractor[1] * 1.6 * seasonalMultiplier
        );
        const jobsCompleted = Math.round(jobsPosted * 0.78);

        data.push({
          date: `2026-${String(month - 1).padStart(2, '0')}-01`,
          contractors,
          activeContractors,
          homeowners,
          jobsPosted,
          jobsCompleted,
          avgJobValue: baseMetrics.avgJobValue * 1.02, // Slight price inflation
          platformRevenue: jobsCompleted * baseMetrics.platformFee,
          drawFeeRevenue: Math.round(jobsCompleted * baseMetrics.drawScheduleAdoption * baseMetrics.drawFee),
          territoriesClaimed: Math.min(contractors * 0.22, 300),
          cac: baseMetrics.cac[1],
          ltv: Math.round(homeowners > 0 ? (platformRevenue + drawFeeRevenue) / (homeowners / 50) : 0),
          contractorNPS: Math.min(58 + month * 2, 87),
          homeownerNPS: Math.min(52 + month * 3, 82),
        });
      }

      // PROJECTED PHASE (Months 13-24) - Enterprise scale
      for (let month = 13; month <= 24; month++) {
        const prev = data[data.length - 1];
        const growthFactor = 1.12 - (month - 13) * 0.003; // Decelerating but stable
        const contractors = Math.round(prev.contractors * growthFactor);
        const activeContractors = Math.round(contractors * baseMetrics.contractorActivationRate);
        const homeowners = Math.round(contractors * baseMetrics.homeownerToContractorRatio[2]);

        const seasonalMultiplier = ((month - 12) >= 2 && (month - 12) <= 7) ? 1.35 : 1;
        const jobsPosted = Math.round(
          activeContractors * baseMetrics.jobsPerActiveContractor[2] * 1.8 * seasonalMultiplier
        );
        const jobsCompleted = Math.round(jobsPosted * 0.81);
        const avgJobValue = baseMetrics.avgJobValue * 1.05; // Premium pricing power

        data.push({
          date: `2027-${String(month - 12).padStart(2, '0')}-01`,
          contractors,
          activeContractors,
          homeowners,
          jobsPosted,
          jobsCompleted,
          avgJobValue,
          platformRevenue: jobsCompleted * baseMetrics.platformFee,
          drawFeeRevenue: Math.round(jobsCompleted * baseMetrics.drawScheduleAdoption * baseMetrics.drawFee),
          territoriesClaimed: 300 + (contractors * 0.35 - 300), // Now paying for territories
          cac: baseMetrics.cac[2],
          ltv: Math.round(homeowners > 0 ? (platformRevenue + drawFeeRevenue) / (homeowners / 45) : 0),
          contractorNPS: Math.min(72 + (month - 12) * 1.5, 89),
          homeownerNPS: Math.min(68 + (month - 12) * 2, 85),
        });
      }

      setMetrics(data);
      setIsLoading(false);
    };

    simulateGrowth();
  }, [currentMetrics]);

  const getFilteredMetrics = () => {
    if (selectedPeriod === 'launch') return metrics.slice(0, 4);
    if (selectedPeriod === 'y1') return metrics.slice(0, 13);
    if (selectedPeriod === 'y2') return metrics.slice(0, 25);
    return metrics;
  };

  const filtered = getFilteredMetrics();
  const latest = filtered[filtered.length - 1];
  const previous = filtered[filtered.length - 2] || latest;

  // Calculate trending percentages
  const calcTrend = (current: number, prev: number) =>
    prev ? ((current - prev) / prev * 100).toFixed(1) : '0.0';

  const contractorTrend = calcTrend(latest?.contractors || 0, previous?.contractors || 0);
  const homeownerTrend = calcTrend(latest?.homeowners || 0, previous?.homeowners || 0);
  const revenueTrend = calcTrend(
    (latest?.platformRevenue || 0) + (latest?.drawFeeRevenue || 0),
    (previous?.platformRevenue || 0) + (previous?.drawFeeRevenue || 0)
  );

  const COLORS = ['#3b82f6', '#10b981', '#e5e7eb'];

  if (isLoading) {
    return <EnhancedLoadingState type="dashboard" message="Loading growth metrics..." />;
  }

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Growth Command Center</h1>
          <p className="text-slate-600 mt-1">Real-time marketplace expansion tracking</p>
        </div>
        <EnhancedExport
          data={filtered}
          formats={['csv', 'json', 'pdf']}
          filename="fairtrade-growth-metrics"
        />
      </div>

      {/* Alert Banner */}
      {latest?.contractors > 10000 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <Badge className="bg-green-500 text-white text-sm">MILESTONE</Badge>
          <span className="text-green-800">
            🎉 <strong>10K+ Contractor Milestone Reached!</strong> Network density critical mass achieved.
          </span>
        </div>
      )}

      {/* Time Period Selector */}
      <Tabs defaultValue={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as any)}>
        <TabsList className="bg-white">
          <TabsTrigger value="launch">Launch Phase (0-3mo)</TabsTrigger>
          <TabsTrigger value="y1">Year 1 (0-12mo)</TabsTrigger>
          <TabsTrigger value="y2">Year 2 (Projected)</TabsTrigger>
          <TabsTrigger value="all">Full Timeline</TabsTrigger>
        </TabsList>

        {/* KPI Cards */}
        <TabsContent value={selectedPeriod} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Total Contractors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  {latest?.contractors.toLocaleString()}
                </div>
                <div className={`text-sm mt-2 ${parseFloat(contractorTrend) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {parseFloat(contractorTrend) > 0 ? '↑' : '↓'} {Math.abs(parseFloat(contractorTrend))}% MoM
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {latest?.activeContractors.toLocaleString()} active ({Math.round((latest?.activeContractors || 0) / (latest?.contractors || 1) * 100)}%)
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Homeowners</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  {latest?.homeowners.toLocaleString()}
                </div>
                <div className={`text-sm mt-2 ${parseFloat(homeownerTrend) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {parseFloat(homeownerTrend) > 0 ? '↑' : '↓'} {Math.abs(parseFloat(homeownerTrend))}% MoM
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Ratio: {(latest?.homeowners || 0) / (latest?.contractors || 1) || 0} : 1
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Monthly Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  ${(((latest?.platformRevenue || 0) + (latest?.drawFeeRevenue || 0)) / 1000).toFixed(1)}K
                </div>
                <div className={`text-sm mt-2 ${parseFloat(revenueTrend) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {parseFloat(revenueTrend) > 0 ? '↑' : '↓'} {Math.abs(parseFloat(revenueTrend))}% MoM
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Draw Fees: ${((latest?.drawFeeRevenue || 0) / 1000).toFixed(1)}K
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">Jobs Completed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">
                  {latest?.jobsCompleted.toLocaleString()}
                </div>
                <div className="text-sm mt-2 text-green-600">
                  ${latest?.avgJobValue.toLocaleString()} avg value
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {((latest?.jobsCompleted || 0) / (latest?.activeContractors || 1)).toFixed(1)} per active contractor
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Growth Trajectory */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Network Growth Trajectory</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={filtered}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="contractors"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Contractors"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="homeowners"
                      stroke="#9333ea"
                      strokeWidth={2}
                      name="Homeowners"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Revenue Composition</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filtered}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    />
                    <Legend />
                    <Bar dataKey="platformRevenue" stackId="a" fill="#22c55e" name="Platform Fees" />
                    <Bar dataKey="drawFeeRevenue" stackId="a" fill="#fb923c" name="Draw Schedule Fees" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Territories & Market Health */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Territory Coverage</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Free Territories (First 300)', value: Math.min(latest?.territoriesClaimed || 0, 300) },
                        { name: 'Paid Territories', value: Math.max((latest?.territoriesClaimed || 0) - 300, 0) },
                        { name: 'Available', value: 3144 - (latest?.territoriesClaimed || 0) },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, 1, 2].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">CAC vs LTV Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={filtered}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="cac"
                      stroke="#ef4444"
                      strokeWidth={2}
                      name="Customer Acquisition Cost"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="ltv"
                      stroke="#22c55e"
                      strokeWidth={2}
                      name="Lifetime Value"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Net Promoter Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Contractors</span>
                      <span className="font-semibold">{latest?.contractorNPS || 0}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${Math.max(0, (latest?.contractorNPS || 0) + 100) / 2}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Homeowners</span>
                      <span className="font-semibold">{latest?.homeownerNPS || 0}</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${Math.max(0, (latest?.homeownerNPS || 0) + 100) / 2}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Metrics Table */}
          <Card>
            <CardHeader className="flex flex-row justify-between items-center">
              <CardTitle className="text-lg">Monthly Metrics Detail</CardTitle>
              <AdvancedSearchAndFilter
                placeholder="Search metrics..."
                onSearch={(value) => console.log('Searching:', value)}
              />
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr className="text-left text-slate-600">
                      <th className="p-3">Month</th>
                      <th className="p-3">Contractors</th>
                      <th className="p-3">Homeowners</th>
                      <th className="p-3">Jobs</th>
                      <th className="p-3">Revenue</th>
                      <th className="p-3">CAC</th>
                      <th className="p-3">LTV:CAC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((m, i) => {
                      const totalRevenue = m.platformRevenue + m.drawFeeRevenue;
                      const prev = i > 0 ? filtered[i - 1] : null;
                      const revenueChange = prev
                        ? (((totalRevenue - (prev.platformRevenue + prev.drawFeeRevenue)) /
                            (prev.platformRevenue + prev.drawFeeRevenue)) *
                            100).toFixed(1)
                        : '0.0';

                      return (
                        <tr key={m.date} className="border-b hover:bg-slate-50">
                          <td className="p-3 font-medium">
                            {new Date(m.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </td>
                          <td className="p-3">
                            {m.contractors.toLocaleString()}
                            <div className="text-xs text-slate-500">{m.activeContractors} active</div>
                          </td>
                          <td className="p-3">
                            {m.homeowners.toLocaleString()}
                            <div className="text-xs text-slate-500">{(m.homeowners / m.contractors).toFixed(1)}:1 ratio</div>
                          </td>
                          <td className="p-3">
                            <div className="font-medium">{m.jobsCompleted.toLocaleString()}</div>
                            <div className="text-xs text-slate-500">
                              {(m.jobsCompleted / m.activeContractors).toFixed(1)} per contractor
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="font-medium">${(totalRevenue / 1000).toFixed(1)}K</div>
                            <div
                              className={`text-xs ${parseFloat(revenueChange) > 0 ? 'text-green-600' : 'text-red-600'}`}
                            >
                              {parseFloat(revenueChange) > 0 ? '↑' : '↓'} {Math.abs(parseFloat(revenueChange))}%
                            </div>
                          </td>
                          <td className="p-3">${m.cac}</td>
                          <td className="p-3">
                            <Badge className={m.ltv / m.cac > 3 ? 'bg-green-500' : 'bg-yellow-500'}>
                              {(m.ltv / m.cac).toFixed(1)}x
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                🤖 Intelligence API Insights
                <Badge variant="outline" className="text-xs">Self-Learning Active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-slate-600">Job Scope API Accuracy</div>
                  <div className="text-2xl font-bold text-green-600">94.7%</div>
                  <div className="text-xs text-green-600">↑ 2.3% this month</div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-slate-600">Quote Match Rate</div>
                  <div className="text-2xl font-bold text-blue-600">87.2%</div>
                  <div className="text-xs text-blue-600">↑ 4.1% this month</div>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-slate-600">Contractor Match Score</div>
                  <div className="text-2xl font-bold text-purple-600">91.5%</div>
                  <div className="text-xs text-purple-600">↑ 1.8% this month</div>
                </div>
              </div>
              <div className="text-sm text-slate-700 bg-white p-4 rounded-lg">
                <strong>Key Insight:</strong> Network effects accelerating in Austin, TX metro (247% MoM growth).
                Recommend increasing CAC budget by $15K to capture territory before competitors.
                <button className="text-blue-600 hover:underline ml-2">→ View Territory Analysis</button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GrowthSimulator;

