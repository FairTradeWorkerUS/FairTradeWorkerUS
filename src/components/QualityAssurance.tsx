import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
  WarningCircle,
  FileText,
  Camera,
  Star,
  TrendUp,
  SlidersHorizontal,
  MagnifyingGlass,
  Download,
  Plus
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface QualityCheck {
  id: string;
  project: string;
  type: 'safety' | 'workmanship' | 'compliance' | 'final-inspection';
  status: 'passed' | 'failed' | 'pending' | 'in-progress';
  inspector: string;
  date: string;
  score: number;
  issues: string[];
  notes: string;
  photos?: string[];
}

export function QualityAssurance() {
  const [checks, setChecks] = useState<QualityCheck[]>([
    {
      id: '1',
      project: 'Kitchen Remodel - Johnson',
      type: 'final-inspection',
      status: 'passed',
      inspector: 'John Martinez',
      date: '2025-01-18',
      score: 95,
      issues: [],
      notes: 'All work completed to specifications. Excellent quality.',
    },
    {
      id: '2',
      project: 'Roof Replacement - Wilson',
      type: 'safety',
      status: 'in-progress',
      inspector: 'Sarah Johnson',
      date: '2025-01-19',
      score: 0,
      issues: ['Safety equipment not properly secured'],
      notes: 'Inspection in progress. Minor safety issues to address.',
    },
    {
      id: '3',
      project: 'Bathroom Renovation - Smith',
      type: 'workmanship',
      status: 'failed',
      inspector: 'Mike Chen',
      date: '2025-01-17',
      score: 65,
      issues: ['Tile alignment issues', 'Grout quality below standard'],
      notes: 'Workmanship issues identified. Requires correction before proceeding.',
    },
  ]);

  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'bg-green-500';
      case 'failed':
        return 'bg-red-500';
      case 'pending':
        return 'bg-yellow-500';
      case 'in-progress':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'safety':
        return ShieldCheck;
      case 'workmanship':
        return CheckCircle;
      case 'compliance':
        return FileText;
      case 'final-inspection':
        return Star;
      default:
        return CheckCircle;
    }
  };

  const filteredChecks = checks.filter(check => {
    const matchesType = filterType === 'all' || check.type === filterType;
    const matchesStatus = filterStatus === 'all' || check.status === filterStatus;
    return matchesType && matchesStatus;
  });

  const passedChecks = checks.filter(c => c.status === 'passed').length;
  const failedChecks = checks.filter(c => c.status === 'failed').length;
  const passRate = checks.length > 0 ? (passedChecks / checks.length) * 100 : 0;
  const averageScore = checks.filter(c => c.score > 0).reduce((sum, c) => sum + c.score, 0) / checks.filter(c => c.score > 0).length || 0;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Quality Assurance</h1>
              </div>
              <p className="text-muted-foreground">
                Ensure quality standards and compliance across all projects
              </p>
            </div>
            <PushableButton size="lg" color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              New Inspection
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Inspections</span>
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{checks.length}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pass Rate</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{passRate.toFixed(1)}%</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Average Score</span>
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{averageScore.toFixed(0)}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Failed</span>
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{failedChecks}</p>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="w-48">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="safety">Safety</SelectItem>
                  <SelectItem value="workmanship">Workmanship</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="final-inspection">Final Inspection</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="ml-auto">
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </Card>

        {/* Inspections List */}
        <div className="space-y-4">
          {filteredChecks.map((check) => {
            const Icon = getTypeIcon(check.type);
            return (
              <Card key={check.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      check.status === 'passed' ? 'bg-green-100 dark:bg-green-900/20' :
                      check.status === 'failed' ? 'bg-red-100 dark:bg-red-900/20' :
                      check.status === 'in-progress' ? 'bg-blue-100 dark:bg-blue-900/20' :
                      'bg-yellow-100 dark:bg-yellow-900/20'
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        check.status === 'passed' ? 'text-green-600' :
                        check.status === 'failed' ? 'text-red-600' :
                        check.status === 'in-progress' ? 'text-blue-600' :
                        'text-yellow-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{check.project}</h3>
                        <Badge className={getStatusColor(check.status)}>
                          {check.status}
                        </Badge>
                        <Badge variant="outline">{check.type}</Badge>
                        {check.score > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-semibold">{check.score}/100</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                        <span>Inspector: {check.inspector}</span>
                        <span>Date: {new Date(check.date).toLocaleDateString()}</span>
                      </div>
                      {check.issues.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold mb-1">Issues Found:</p>
                          <ul className="list-disc list-inside text-sm text-muted-foreground">
                            {check.issues.map((issue, index) => (
                              <li key={index}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <p className="text-sm text-muted-foreground">{check.notes}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <FileText className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    {check.photos && check.photos.length > 0 && (
                      <Button variant="outline" size="sm">
                        <Camera className="w-4 h-4 mr-2" />
                        Photos ({check.photos.length})
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
