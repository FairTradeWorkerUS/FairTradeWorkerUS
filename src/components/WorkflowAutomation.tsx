import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lightning,
  Plus,
  Play,
  Pause,
  Trash,
  Pencil,
  CheckCircle,
  Clock,
  ArrowRight,
  Gear,
  FlowArrow,
  Bell,
  Envelope,
  Calendar,
  Money,
  Star,
  Shield,
  FileText,
  Users,
  ChartLine,
  Sparkle,
  Timer,
  CheckCircle as CheckCircleIcon,
  Warning
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StandardPageHeader } from './StandardPageHeader';
import { toast } from 'sonner';

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  actions: string[];
  status: 'active' | 'inactive' | 'error';
  executions: number;
  lastRun: string;
  nextRun: string;
}

export function WorkflowAutomation() {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Auto-Send Welcome Email',
      description: 'Automatically send welcome email to new customers',
      trigger: 'New customer registered',
      actions: ['Send welcome email', 'Add to mailing list', 'Create follow-up task'],
      status: 'active',
      executions: 234,
      lastRun: '2025-01-19T10:30:00',
      nextRun: 'On trigger',
    },
    {
      id: '2',
      name: 'Job Completion Follow-Up',
      description: 'Send follow-up email and request review after job completion',
      trigger: 'Job status changed to completed',
      actions: ['Send thank you email', 'Request review', 'Schedule follow-up call'],
      status: 'active',
      executions: 156,
      lastRun: '2025-01-18T15:45:00',
      nextRun: 'On trigger',
    },
    {
      id: '3',
      name: 'Low Stock Alert',
      description: 'Notify when inventory items fall below minimum stock',
      trigger: 'Inventory quantity < minimum stock',
      actions: ['Send alert email', 'Create purchase order', 'Notify supplier'],
      status: 'active',
      executions: 12,
      lastRun: '2025-01-17T09:15:00',
      nextRun: 'On trigger',
    },
    {
      id: '4',
      name: 'Auto-Invoice Generation',
      description: 'Automatically generate and send invoice when job is marked complete',
      trigger: 'Job marked as completed',
      actions: ['Generate PDF invoice', 'Send to customer', 'Create payment reminder task'],
      status: 'active',
      executions: 89,
      lastRun: '2025-01-19T08:15:00',
      nextRun: 'On trigger',
    },
    {
      id: '5',
      name: 'Bid Reminder Automation',
      description: 'Send reminder to contractors who haven\'t bid on jobs after 24 hours',
      trigger: 'Job posted > 24 hours with no bids',
      actions: ['Send reminder notification', 'Update job priority', 'Notify territory operator'],
      status: 'active',
      executions: 45,
      lastRun: '2025-01-19T09:00:00',
      nextRun: 'On trigger',
    },
    {
      id: '6',
      name: 'Payment Overdue Alert',
      description: 'Automatically alert customers when payment is overdue',
      trigger: 'Payment due date passed',
      actions: ['Send payment reminder', 'Create collection task', 'Notify contractor'],
      status: 'active',
      executions: 23,
      lastRun: '2025-01-19T07:30:00',
      nextRun: 'On trigger',
    },
    {
      id: '7',
      name: 'Contractor Availability Sync',
      description: 'Automatically update contractor availability based on scheduled jobs',
      trigger: 'New job scheduled or cancelled',
      actions: ['Update calendar', 'Block availability', 'Send confirmation'],
      status: 'active',
      executions: 312,
      lastRun: '2025-01-19T11:20:00',
      nextRun: 'On trigger',
    },
    {
      id: '8',
      name: 'Review Request Automation',
      description: 'Request review from homeowner 3 days after job completion',
      trigger: 'Job completed 3 days ago, no review',
      actions: ['Send review request', 'Offer incentive', 'Schedule follow-up'],
      status: 'active',
      executions: 67,
      lastRun: '2025-01-19T10:00:00',
      nextRun: 'On trigger',
    },
    {
      id: '9',
      name: 'Compliance Expiration Warning',
      description: 'Alert contractors when licenses or insurance are expiring soon',
      trigger: 'License/insurance expiring in 30 days',
      actions: ['Send expiration warning', 'Create renewal task', 'Notify admin if critical'],
      status: 'active',
      executions: 8,
      lastRun: '2025-01-19T06:00:00',
      nextRun: 'On trigger',
    },
    {
      id: '10',
      name: 'Smart Job Matching',
      description: 'Automatically match new jobs to best-fit contractors based on skills and location',
      trigger: 'New job posted',
      actions: ['Analyze job requirements', 'Find matching contractors', 'Send job notifications'],
      status: 'active',
      executions: 445,
      lastRun: '2025-01-19T12:15:00',
      nextRun: 'On trigger',
    },
    {
      id: '11',
      name: 'Material Cost Tracking',
      description: 'Automatically track and categorize material costs from receipts',
      trigger: 'Receipt uploaded to job',
      actions: ['Extract expense data', 'Categorize expense', 'Update job budget'],
      status: 'active',
      executions: 128,
      lastRun: '2025-01-19T11:45:00',
      nextRun: 'On trigger',
    },
    {
      id: '12',
      name: 'Weather-Based Job Scheduling',
      description: 'Reschedule outdoor jobs when severe weather is forecasted',
      trigger: 'Severe weather alert for job location',
      actions: ['Notify contractor and homeowner', 'Suggest reschedule date', 'Update calendar'],
      status: 'active',
      executions: 5,
      lastRun: '2025-01-18T14:30:00',
      nextRun: 'On trigger',
    },
  ]);

  const [showCreateForm, setShowCreateForm] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500';
      case 'inactive':
        return 'bg-gray-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const totalExecutions = workflows.reduce((sum, w) => sum + w.executions, 0);
  const activeWorkflows = workflows.filter(w => w.status === 'active').length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Standardized Header */}
        <StandardPageHeader
          title="Workflow Automation"
          description="Automate repetitive tasks and streamline your business processes with intelligent workflows"
          icon={<Lightning className="w-8 h-8 text-primary" weight="duotone" />}
        >
          <PushableButton
            onClick={() => setShowCreateForm(true)}
            size="lg"
            color="#008bf8"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Workflow
          </PushableButton>
        </StandardPageHeader>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Workflows</span>
                <Lightning className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{activeWorkflows}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Executions</span>
                <Play className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{totalExecutions}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Time Saved</span>
                <Clock className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{(totalExecutions * 15 / 60).toFixed(1)}h</p>
            </Card>
          </div>
        </div>

        {/* Workflows List */}
        <div className="space-y-4">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="text-2xl font-bold">{workflow.name}</h3>
                    <Badge className={getStatusColor(workflow.status)}>
                      {workflow.status}
                    </Badge>
                    <Badge variant="outline">
                      {workflow.executions} executions
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mb-4">{workflow.description}</p>
                  
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold">Trigger:</span>
                      <Badge variant="outline">{workflow.trigger}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">Actions:</span>
                      <div className="flex flex-wrap gap-2">
                        {workflow.actions.map((action, index) => (
                          <div key={index} className="flex items-center gap-1">
                            <ArrowRight className="w-3 h-3 text-muted-foreground" />
                            <Badge variant="outline" className="text-xs">{action}</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Last run: {new Date(workflow.lastRun).toLocaleString()}</span>
                    <span>Next run: {workflow.nextRun}</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button variant="outline" size="sm">
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm">
                    {workflow.status === 'active' ? (
                      <>
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Activate
                      </>
                    )}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Create Workflow Form */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-background rounded-lg max-w-2xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Create New Workflow</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCreateForm(false)}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>Workflow Name</Label>
                  <Input placeholder="Enter workflow name" />
                </div>
                <div>
                  <Label>Description</Label>
                  <Input placeholder="Describe what this workflow does" />
                </div>
                <div>
                  <Label>Trigger</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select trigger event" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new-customer">New customer registered</SelectItem>
                      <SelectItem value="job-completed">Job status changed to completed</SelectItem>
                      <SelectItem value="low-stock">Inventory quantity &lt; minimum</SelectItem>
                      <SelectItem value="payment-received">Payment received</SelectItem>
                      <SelectItem value="lead-created">New lead created</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Actions</Label>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" defaultChecked />
                      <span>Send email notification</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" defaultChecked />
                      <span>Create task</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" className="w-4 h-4" />
                      <span>Update status</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-4">
                  <PushableButton size="lg" color="#008bf8" className="flex-1">
                    Create Workflow
                  </PushableButton>
                  <Button
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
