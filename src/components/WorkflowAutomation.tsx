import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lightning,
  Plus,
  Play,
  Pause,
  Trash,
  Edit,
  CheckCircle,
  Clock,
  ArrowRight,
  Settings,
  Zap,
  FlowArrow
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Switch } from '@/components/ui/switch';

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
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Lightning className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Workflow Automation</h1>
              </div>
              <p className="text-muted-foreground">
                Automate repetitive tasks and streamline your business processes
              </p>
            </div>
            <PushableButton
              onClick={() => setShowCreateForm(true)}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Workflow
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Workflows</span>
                <Zap className="w-5 h-5 text-primary" />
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
                    <Edit className="w-4 h-4 mr-2" />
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
