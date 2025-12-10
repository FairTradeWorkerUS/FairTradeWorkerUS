// Enterprise-Grade CRM - Rivals Salesforce, HubSpot, Pipedrive
// FREE on signup - This will put competitors to shame

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Plus,
  Calendar,
  ChatCircle,
  FileText,
  CurrencyDollar,
  TrendUp,
  Star,
  Clock,
  CheckCircle,
  WarningCircle,
  Phone,
  VideoCamera,
  Envelope,
  MapPin,
  Briefcase,
  Funnel,
  ChartLine,
  Target,
  Bell,
  Tag,
  FunnelSimple as Filter,
  MagnifyingGlass,
  ArrowRight,
  ArrowLeft,
  Download,
  Upload,
  Share,
  Link,
  Building,
  Globe,
  CreditCard,
  Receipt,
  Note,
  Camera,
  PaperPlaneTilt,
  CalendarBlank,
  Timer,
  Lightning,
  Brain,
  Gear,
  Play,
  Pause,
  Stop,
  Archive,
  Trash,
  Eye,
  EyeSlash,
  Lock,
  LockOpen as Unlock,
  UserPlus,
  UserMinus,
  Handshake,
  Trophy,
  Graph,
  ChartPie as PieChart,
  ChartBar as BarChart,
  ChartLine as LineChart,
  Pulse,
  FloppyDisk as Save,
} from '@phosphor-icons/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { crmStore, type CRMCustomer, type CRMDeal, type CRMTask, type CRMActivity } from '@/lib/crm-store';
import { dataStore } from '@/lib/store';
import { useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// Customer interface - uses CRMCustomer type for full compatibility
type Customer = CRMCustomer;

interface Deal {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';
  probability: number;
  expectedCloseDate: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
  notes: string;
}

interface Task {
  id: string;
  title: string;
  customerId?: string;
  dealId?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not-started' | 'in-progress' | 'completed' | 'cancelled';
  assignedTo: string;
  description: string;
  reminder?: string;
}

interface Email {
  id: string;
  customerId: string;
  subject: string;
  body: string;
  sentAt: string;
  opened: boolean;
  clicked: boolean;
  replied: boolean;
  template?: string;
}

interface Activity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'project' | 'payment' | 'note' | 'task' | 'deal';
  date: string;
  description: string;
  outcome: string;
  customerId: string;
  userId: string;
  duration?: number;
  attachments?: string[];
}

interface Pipeline {
  id: string;
  name: string;
  stages: string[];
  deals: Deal[];
}

interface CustomerRelationshipManagerProps {
  currentUserId?: string;
}

export function CustomerRelationshipManager({ currentUserId }: CustomerRelationshipManagerProps = {}) {
  const [view, setView] = useState<'dashboard' | 'customers' | 'deals' | 'pipeline' | 'tasks' | 'emails' | 'analytics' | 'automation'>('dashboard');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showDealForm, setShowDealForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showInviteContractorDialog, setShowInviteContractorDialog] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedActivities, setSelectedActivities] = useState<CRMActivity[]>([]);
  const [importPreview, setImportPreview] = useState<Partial<CRMCustomer>[]>([]);
  const [importFile, setImportFile] = useState<File | null>(null);
  
  // Load data from store
  useEffect(() => {
    loadCRMData();
  }, [currentUserId]);

  const loadCRMData = async () => {
    setLoading(true);
    try {
      const [loadedCustomers, loadedDeals, loadedTasks, loadedActivities] = await Promise.all([
        crmStore.getCustomers(currentUserId),
        crmStore.getDeals(currentUserId),
        crmStore.getTasks(currentUserId),
        crmStore.getActivities(undefined, currentUserId)
      ]);
      
      // Convert CRMCustomer to Customer format for compatibility
      setCustomers(loadedCustomers as Customer[]);
      setDeals(loadedDeals as Deal[]);
      setTasks(loadedTasks as Task[]);
      setSelectedActivities(loadedActivities);
      
      // If no data exists, initialize with demo data (only on first load)
      if (loadedCustomers.length === 0 && !currentUserId) {
        const demoCustomers: CRMCustomer[] = [
          {
            id: '1',
            name: 'Sarah Johnson',
            email: 'sarah@email.com',
            phone: '(555) 123-4567',
            location: 'Austin, TX',
            status: 'vip',
            totalSpent: 125000,
            jobsCompleted: 3,
            averageRating: 4.9,
            lastContact: '2025-01-18',
            nextFollowUp: '2025-02-15',
            lifetimeValue: 125000,
            tags: ['repeat-customer', 'high-value', 'referral-source'],
            notes: 'Excellent customer. Always pays on time. Has referred 2 other customers.',
            company: 'Johnson Properties',
            jobTitle: 'Property Manager',
            source: 'Referral',
            probability: 95,
            estimatedValue: 50000,
            stage: 'closed-won',
            owner: 'You',
            createdAt: '2024-06-15',
            lastActivity: '2025-01-18',
            emailOpenRate: 87,
            emailClickRate: 34,
            userId: currentUserId,
          },
          {
            id: '2',
            name: 'Michael Chen',
            email: 'michael@email.com',
            phone: '(555) 234-5678',
            location: 'Dallas, TX',
            status: 'qualified',
            totalSpent: 45000,
            jobsCompleted: 2,
            averageRating: 4.7,
            lastContact: '2025-01-15',
            nextFollowUp: '2025-02-01',
            lifetimeValue: 45000,
            tags: ['active', 'satisfied'],
            notes: 'Regular customer. Good communication.',
            company: 'Chen Construction',
            source: 'Website',
            probability: 75,
            estimatedValue: 30000,
            stage: 'proposal',
            owner: 'You',
            createdAt: '2024-08-20',
            lastActivity: '2025-01-15',
            emailOpenRate: 72,
            emailClickRate: 28,
            userId: currentUserId,
          },
          {
            id: '3',
            name: 'David Wilson',
            email: 'david@email.com',
            phone: '(555) 345-6789',
            location: 'Houston, TX',
            status: 'at-risk',
            totalSpent: 28000,
            jobsCompleted: 1,
            averageRating: 3.5,
            lastContact: '2025-01-10',
            nextFollowUp: '2025-01-25',
            lifetimeValue: 28000,
            tags: ['needs-attention'],
            notes: 'Had some issues with last project. Needs follow-up.',
            source: 'Social Media',
            probability: 30,
            estimatedValue: 15000,
            stage: 'negotiation',
            owner: 'You',
            createdAt: '2024-11-05',
            lastActivity: '2025-01-10',
            emailOpenRate: 45,
            emailClickRate: 12,
            userId: currentUserId,
          },
        ];
        // Save demo data
        for (const customer of demoCustomers) {
          await crmStore.saveCustomer(customer);
        }
        setCustomers(demoCustomers as Customer[]);
      }
    } catch (error) {
      console.error('Failed to load CRM data:', error);
      toast.error('Failed to load CRM data');
    } finally {
      setLoading(false);
    }
  };

  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip':
      case 'won':
        return 'bg-purple-500';
      case 'qualified':
      case 'proposal':
        return 'bg-blue-500';
      case 'active':
      case 'negotiation':
        return 'bg-yellow-500';
      case 'lead':
        return 'bg-gray-500';
      case 'at-risk':
      case 'lost':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Filter customers
  const filteredCustomers = customers.filter(customer => {
    const matchesStatus = filterStatus === 'all' || customer.status === filterStatus;
    const matchesSearch = searchQuery === '' || 
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.company?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate stats
  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const averageLTV = customers.length > 0 ? customers.reduce((sum, c) => sum + c.lifetimeValue, 0) / customers.length : 0;
  const vipCustomers = customers.filter(c => c.status === 'vip').length;
  const activeDeals = deals.filter(d => d.stage !== 'closed-won' && d.stage !== 'closed-lost');
  const totalDealValue = deals.reduce((sum, d) => sum + d.value, 0);
  const wonDeals = deals.filter(d => d.stage === 'closed-won');
  const wonDealValue = wonDeals.reduce((sum, d) => sum + d.value, 0);
  const conversionRate = deals.length > 0 ? (wonDeals.length / deals.length) * 100 : 0;
  const avgDealSize = deals.length > 0 ? totalDealValue / deals.length : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading CRM data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Enterprise CRM - Free Forever"
              description="A complete customer relationship management system that rivals Salesforce and HubSpot. Track deals, manage pipelines, automate workflows, and grow your business - all included free with your account."
              features={[
                "Complete pipeline management with visual kanban boards",
                "Advanced deal tracking and forecasting",
                "Email integration with open/click tracking",
                "Task management with reminders and automation",
                "Activity timeline for every customer",
                "Sales analytics and reporting",
                "Workflow automation and triggers",
                "Contact segmentation and tagging",
                "Document management and sharing",
                "Team collaboration and assignment"
              ]}
              linkTo="#help"
              linkText="Learn about CRM features"
              variant="info"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Customer Relationship Manager</h1>
                <Badge className="bg-green-500 text-white">FREE</Badge>
              </div>
              <p className="text-muted-foreground">
                Enterprise-grade CRM included free with your account
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setShowImportDialog(true)}
              >
                <Upload className="w-4 h-4 mr-2" />
                Import Customers
              </Button>
              <Button variant="outline" onClick={async () => {
                try {
                  const data = {
                    customers,
                    deals,
                    tasks,
                    activities: selectedActivities,
                  };
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `crm-export-${new Date().toISOString().split('T')[0]}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success('CRM data exported successfully');
                } catch (error) {
                  toast.error('Failed to export data');
                }
              }}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <PushableButton 
                size="lg" 
                color="#008bf8"
                onClick={() => {
                  setEditingCustomer(null);
                  setShowCustomerForm(true);
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </PushableButton>
            </div>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <Tabs value={view} onValueChange={(v) => setView(v as any)} className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="deals">Deals</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="emails">Emails</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>

          {/* Dashboard View */}
          <TabsContent value="dashboard" className="space-y-6">
            {/* Stats Dashboard */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* Recent Activity */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest customer interactions and updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {selectedActivities.slice(0, 10).map((activity) => {
                        const customer = customers.find(c => c.id === activity.customerId);
                        const getActivityIcon = () => {
                          switch (activity.type) {
                            case 'call': return <Phone className="w-4 h-4" />;
                            case 'email': return <Envelope className="w-4 h-4" />;
                            case 'meeting': return <Calendar className="w-4 h-4" />;
                            case 'project': return <Briefcase className="w-4 h-4" />;
                            case 'payment': return <CurrencyDollar className="w-4 h-4" />;
                            case 'note': return <Note className="w-4 h-4" />;
                            case 'task': return <CheckCircle className="w-4 h-4" />;
                            case 'deal': return <Handshake className="w-4 h-4" />;
                            default: return <Clock className="w-4 h-4" />;
                          }
                        };
                        return (
                          <div key={activity.id} className="flex items-start gap-4 p-3 rounded-lg border border-border hover:bg-muted/50">
                            <div className="p-2 rounded-full bg-primary/10">
                              {getActivityIcon()}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-semibold">{customer?.name || 'Unknown'}</span>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(activity.date).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">{activity.description}</p>
                              <p className="text-xs text-muted-foreground mt-1">{activity.outcome}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Pipeline Value</span>
                      <span className="font-bold">${totalDealValue.toLocaleString()}</span>
                    </div>
                    <Progress value={75} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Won This Month</span>
                      <span className="font-bold">${wonDealValue.toLocaleString()}</span>
                    </div>
                    <Progress value={conversionRate} className="h-2" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">VIP Customers</span>
                      <span className="font-bold">{vipCustomers}</span>
                    </div>
                    <Progress value={(vipCustomers / totalCustomers) * 100} className="h-2" />
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Avg Deal Size</span>
                      <span className="font-semibold">${avgDealSize.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Avg LTV</span>
                      <span className="font-semibold">${averageLTV.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Email Open Rate</span>
                      <span className="font-semibold">72%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Tasks */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Upcoming Tasks</CardTitle>
                    <CardDescription>Tasks due in the next 7 days</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tasks.filter(t => t.status !== 'completed').slice(0, 5).map((task) => {
                    const customer = customers.find(c => c.id === task.customerId);
                    const getPriorityColor = () => {
                      switch (task.priority) {
                        case 'urgent': return 'bg-red-500';
                        case 'high': return 'bg-orange-500';
                        case 'medium': return 'bg-yellow-500';
                        case 'low': return 'bg-blue-500';
                        default: return 'bg-gray-500';
                      }
                    };
                    return (
                      <div key={task.id} className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/50">
                        <div className={`w-2 h-2 rounded-full ${getPriorityColor()}`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold">{task.title}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                          {customer && (
                            <p className="text-sm text-muted-foreground">{customer.name}</p>
                          )}
                        </div>
                        <Badge variant={task.status === 'completed' ? 'default' : 'outline'}>
                          {task.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers View */}
          <TabsContent value="customers" className="space-y-6">
            {/* Filters and Search */}
            <Card className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search customers, companies, emails..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Customers</SelectItem>
                    <SelectItem value="lead">Leads</SelectItem>
                    <SelectItem value="qualified">Qualified</SelectItem>
                    <SelectItem value="vip">VIP</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="at-risk">At Risk</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="w-4 h-4 mr-2" />
                  More Filters
                </Button>
              </div>
            </Card>

            {/* Customers Grid */}
            {!selectedCustomer ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustomers.map((customer) => (
                  <Card
                    key={customer.id}
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => setSelectedCustomer(customer)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="text-lg">{customer.name[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-bold text-lg">{customer.name}</h3>
                          {customer.company && (
                            <p className="text-sm text-muted-foreground">{customer.company}</p>
                          )}
                        </div>
                      </div>
                      <Badge className={getStatusColor(customer.status)}>
                        {customer.status.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Envelope className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{customer.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">{customer.location}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Total Spent</p>
                        <p className="font-bold">${customer.totalSpent.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">LTV</p>
                        <p className="font-bold">${customer.lifetimeValue.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-semibold">{customer.averageRating}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Phone className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Envelope className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              /* Customer Detail View */
              <div className="space-y-6">
                <Button
                  variant="ghost"
                  onClick={() => setSelectedCustomer(null)}
                  className="mb-4"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Customers
                </Button>

                <Tabs defaultValue="overview" className="space-y-6">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="deals">Deals</TabsTrigger>
                    <TabsTrigger value="activity">Activity</TabsTrigger>
                    <TabsTrigger value="emails">Emails</TabsTrigger>
                    <TabsTrigger value="tasks">Tasks</TabsTrigger>
                    <TabsTrigger value="documents">Documents</TabsTrigger>
                    <TabsTrigger value="notes">Notes</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview">
                    <div className="grid lg:grid-cols-3 gap-6">
                      <Card className="lg:col-span-2">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <Avatar className="w-20 h-20">
                                <AvatarFallback className="text-3xl">{selectedCustomer.name[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h2 className="text-3xl font-bold mb-2">{selectedCustomer.name}</h2>
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge className={getStatusColor(selectedCustomer.status)}>
                                    {selectedCustomer.status.toUpperCase()}
                                  </Badge>
                                  {selectedCustomer.status === 'vip' && (
                                    <Star className="w-5 h-5 text-purple-500 fill-purple-500" />
                                  )}
                                </div>
                                {selectedCustomer.company && (
                                  <p className="text-muted-foreground">{selectedCustomer.company}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  const phoneNumber = selectedCustomer.phone.replace(/\D/g, '');
                                  window.open(`tel:${phoneNumber}`, '_self');
                                }}
                              >
                                <Phone className="w-4 h-4 mr-2" />
                                Call
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  window.location.href = `mailto:${selectedCustomer.email}`;
                                }}
                              >
                                <Envelope className="w-4 h-4 mr-2" />
                                Email
                              </Button>
                              <Button variant="outline">
                                <VideoCamera className="w-4 h-4 mr-2" />
                                Video
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  setEditingCustomer(selectedCustomer);
                                  setShowCustomerForm(true);
                                }}
                              >
                                <Gear className="w-4 h-4 mr-2" />
                                Edit
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={async () => {
                                  if (confirm(`Are you sure you want to delete ${selectedCustomer.name}?`)) {
                                    try {
                                      await crmStore.deleteCustomer(selectedCustomer.id);
                                      await loadCRMData();
                                      setSelectedCustomer(null);
                                      toast.success('Customer deleted successfully');
                                    } catch (error) {
                                      toast.error('Failed to delete customer');
                                    }
                                  }
                                }}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash className="w-4 h-4 mr-2" />
                                Delete
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <h3 className="font-bold mb-4">Contact Information</h3>
                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <Envelope className="w-5 h-5 text-muted-foreground" />
                                  <div>
                                    <p className="font-medium">{selectedCustomer.email}</p>
                                    {selectedCustomer.emailOpenRate && (
                                      <p className="text-xs text-muted-foreground">
                                        {selectedCustomer.emailOpenRate}% open rate
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <Phone className="w-5 h-5 text-muted-foreground" />
                                  <div>
                                    <p className="font-medium">{selectedCustomer.phone}</p>
                                    {selectedCustomer.phoneSecondary && (
                                      <p className="text-xs text-muted-foreground">
                                        Secondary: {selectedCustomer.phoneSecondary}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <MapPin className="w-5 h-5 text-muted-foreground" />
                                  <div>
                                    <p className="font-medium">{selectedCustomer.location}</p>
                                    {selectedCustomer.address && (
                                      <p className="text-xs text-muted-foreground">
                                        {selectedCustomer.address.street && `${selectedCustomer.address.street}, `}
                                        {selectedCustomer.address.city && `${selectedCustomer.address.city}, `}
                                        {selectedCustomer.address.state} {selectedCustomer.address.zipCode}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                {selectedCustomer.company && (
                                  <div className="flex items-center gap-3">
                                    <Building className="w-5 h-5 text-muted-foreground" />
                                    <div>
                                      <p className="font-medium">{selectedCustomer.company}</p>
                                      {selectedCustomer.jobTitle && (
                                        <p className="text-xs text-muted-foreground">{selectedCustomer.jobTitle}</p>
                                      )}
                                      {selectedCustomer.department && (
                                        <p className="text-xs text-muted-foreground">{selectedCustomer.department}</p>
                                      )}
                                    </div>
                                  </div>
                                )}
                                {selectedCustomer.website && (
                                  <div className="flex items-center gap-3">
                                    <Globe className="w-5 h-5 text-muted-foreground" />
                                    <a href={selectedCustomer.website} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                      {selectedCustomer.website}
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              <h3 className="font-bold mb-4">First Contact Information</h3>
                              <div className="space-y-3 mb-4 p-3 bg-muted/50 rounded-lg">
                                {selectedCustomer.whereMet && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">Where You Met</p>
                                    <p className="font-medium">{selectedCustomer.whereMet}</p>
                                  </div>
                                )}
                                {selectedCustomer.whenMet && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">When You Met</p>
                                    <p className="font-medium">
                                      {new Date(selectedCustomer.whenMet).toLocaleDateString('en-US', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric' 
                                      })}
                                    </p>
                                  </div>
                                )}
                                {selectedCustomer.firstContactMethod && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">First Contact Method</p>
                                    <Badge variant="outline">{selectedCustomer.firstContactMethod}</Badge>
                                  </div>
                                )}
                                {selectedCustomer.firstContactNotes && (
                                  <div>
                                    <p className="text-xs text-muted-foreground mb-1">First Contact Notes</p>
                                    <p className="text-sm">{selectedCustomer.firstContactNotes}</p>
                                  </div>
                                )}
                              </div>
                              <h3 className="font-bold mb-4">Business Metrics</h3>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">Total Spent</span>
                                  <span className="font-bold text-lg">${selectedCustomer.totalSpent.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">Jobs Completed</span>
                                  <span className="font-bold">{selectedCustomer.jobsCompleted}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">Average Rating</span>
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                    <span className="font-bold">{selectedCustomer.averageRating}</span>
                                  </div>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">Lifetime Value</span>
                                  <span className="font-bold text-lg">${selectedCustomer.lifetimeValue.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-muted-foreground">Deal Probability</span>
                                  <div className="flex items-center gap-2">
                                    <Progress value={selectedCustomer.probability} className="w-24 h-2" />
                                    <span className="font-bold">{selectedCustomer.probability}%</span>
                                  </div>
                                </div>
                                {selectedCustomer.leadScore !== undefined && (
                                  <div className="flex justify-between items-center">
                                    <span className="text-muted-foreground">Lead Score</span>
                                    <Badge variant="outline">{selectedCustomer.leadScore}/100</Badge>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <Button className="w-full justify-start" variant="outline">
                            <Phone className="w-4 h-4 mr-2" />
                            Make Call
                          </Button>
                          <Button className="w-full justify-start" variant="outline">
                            <Envelope className="w-4 h-4 mr-2" />
                            Send Email
                          </Button>
                          <Button className="w-full justify-start" variant="outline">
                            <Calendar className="w-4 h-4 mr-2" />
                            Schedule Meeting
                          </Button>
                          <Button className="w-full justify-start" variant="outline">
                            <FileText className="w-4 h-4 mr-2" />
                            Create Deal
                          </Button>
                          <Button 
                            className="w-full justify-start" 
                            variant="outline"
                            onClick={() => {
                              setEditingTask(null);
                              setShowTaskForm(true);
                            }}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Add Task
                          </Button>
                          <Button 
                            className="w-full justify-start" 
                            variant="outline"
                            onClick={() => {
                              setShowActivityForm(true);
                            }}
                          >
                            <Note className="w-4 h-4 mr-2" />
                            Add Note
                          </Button>
                          <Separator />
                          <Button className="w-full justify-start" variant="outline">
                            <Tag className="w-4 h-4 mr-2" />
                            Manage Tags
                          </Button>
                          <Button className="w-full justify-start" variant="outline">
                            <Share className="w-4 h-4 mr-2" />
                            Share Contact
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="deals">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Deals</CardTitle>
                            <CardDescription>All deals associated with this customer</CardDescription>
                          </div>
                          <Button
                            onClick={() => {
                              setEditingDeal(null);
                              setShowDealForm(true);
                            }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            New Deal
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {deals.filter(d => d.customerId === selectedCustomer.id).map((deal) => (
                            <Card key={deal.id} className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-2">
                                    <h4 className="font-bold text-lg">{deal.title}</h4>
                                    <Badge variant={deal.stage === 'closed-won' ? 'default' : 'outline'}>
                                      {deal.stage}
                                    </Badge>
                                  </div>
                                  <div className="grid md:grid-cols-4 gap-4 text-sm">
                                    <div>
                                      <p className="text-muted-foreground">Value</p>
                                      <p className="font-bold">${deal.value.toLocaleString()}</p>
                                    </div>
                                    <div>
                                      <p className="text-muted-foreground">Probability</p>
                                      <div className="flex items-center gap-2">
                                        <Progress value={deal.probability} className="w-20 h-2" />
                                        <span className="font-bold">{deal.probability}%</span>
                                      </div>
                                    </div>
                                    <div>
                                      <p className="text-muted-foreground">Expected Close</p>
                                      <p className="font-bold">
                                        {new Date(deal.expectedCloseDate).toLocaleDateString()}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-muted-foreground">Owner</p>
                                      <p className="font-bold">{deal.owner}</p>
                                    </div>
                                  </div>
                                  {deal.notes && (
                                    <p className="text-sm text-muted-foreground mt-3">{deal.notes}</p>
                                  )}
                                </div>
                                <div className="flex gap-2">
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={() => {
                                      setEditingDeal(deal);
                                      setShowDealForm(true);
                                    }}
                                  >
                                    <Gear className="w-4 h-4" />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon"
                                    onClick={async () => {
                                      if (confirm(`Are you sure you want to delete this deal?`)) {
                                        try {
                                          await crmStore.deleteDeal(deal.id);
                                          await loadCRMData();
                                          toast.success('Deal deleted successfully');
                                        } catch (error) {
                                          toast.error('Failed to delete deal');
                                        }
                                      }
                                    }}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="activity">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Activity Timeline</CardTitle>
                            <CardDescription>Complete interaction history</CardDescription>
                          </div>
                          <Button
                            onClick={() => {
                              setShowActivityForm(true);
                            }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Log Activity
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {selectedActivities
                            .filter(a => a.customerId === selectedCustomer.id)
                            .map((activity) => {
                              const getActivityIcon = () => {
                                switch (activity.type) {
                                  case 'call': return <Phone className="w-5 h-5" />;
                                  case 'email': return <Envelope className="w-5 h-5" />;
                                  case 'meeting': return <Calendar className="w-5 h-5" />;
                                  case 'project': return <Briefcase className="w-5 h-5" />;
                                  case 'payment': return <CurrencyDollar className="w-5 h-5" />;
                                  case 'note': return <Note className="w-5 h-5" />;
                                  case 'task': return <CheckCircle className="w-5 h-5" />;
                                  case 'deal': return <Handshake className="w-5 h-5" />;
                                  default: return <Clock className="w-5 h-5" />;
                                }
                              };
                              return (
                                <div key={activity.id} className="flex items-start gap-4 p-4 rounded-lg border border-border">
                                  <div className="p-2 rounded-full bg-primary/10">
                                    {getActivityIcon()}
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="flex items-center gap-2">
                                        <Badge variant="outline">{activity.type}</Badge>
                                        <span className="font-semibold">{activity.description}</span>
                                      </div>
                                      <span className="text-sm text-muted-foreground">
                                        {new Date(activity.date).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{activity.outcome}</p>
                                    {activity.duration && (
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Duration: {activity.duration} minutes
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="emails">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Email History</CardTitle>
                            <CardDescription>Track all email communications</CardDescription>
                          </div>
                          <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Send Email
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <Card className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="font-semibold">Project Proposal - Kitchen Remodel</h4>
                                <p className="text-sm text-muted-foreground">Sent on Jan 12, 2025</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-green-500/10 text-green-500">
                                  Opened
                                </Badge>
                                <Badge variant="outline" className="bg-blue-500/10 text-blue-500">
                                  Clicked
                                </Badge>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Thank you for considering us for your kitchen remodel project...
                            </p>
                            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                              <span>Open Rate: 87%</span>
                              <span>Click Rate: 34%</span>
                              <span>Replied: Yes</span>
                            </div>
                          </Card>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="tasks">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Tasks</CardTitle>
                            <CardDescription>All tasks related to this customer</CardDescription>
                          </div>
                          <Button
                            onClick={() => {
                              setEditingTask(null);
                              setShowTaskForm(true);
                            }}
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            New Task
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {tasks
                            .filter(t => t.customerId === selectedCustomer.id)
                            .map((task) => {
                              const getPriorityColor = () => {
                                switch (task.priority) {
                                  case 'urgent': return 'bg-red-500';
                                  case 'high': return 'bg-orange-500';
                                  case 'medium': return 'bg-yellow-500';
                                  case 'low': return 'bg-blue-500';
                                  default: return 'bg-gray-500';
                                }
                              };
                              return (
                                <div key={task.id} className="flex items-center gap-4 p-4 rounded-lg border border-border">
                                  <div className={`w-3 h-3 rounded-full ${getPriorityColor()}`} />
                                  <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="font-semibold">{task.title}</span>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs text-muted-foreground">
                                          Due: {new Date(task.dueDate).toLocaleDateString()}
                                        </span>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-6 w-6"
                                          onClick={() => {
                                            setEditingTask(task);
                                            setShowTaskForm(true);
                                          }}
                                        >
                                          <Gear className="w-3 h-3" />
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-6 w-6 text-red-600"
                                          onClick={async () => {
                                            if (confirm('Delete this task?')) {
                                              try {
                                                await crmStore.deleteTask(task.id);
                                                await loadCRMData();
                                                toast.success('Task deleted');
                                              } catch (error) {
                                                toast.error('Failed to delete task');
                                              }
                                            }
                                          }}
                                        >
                                          <Trash className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{task.description}</p>
                                  </div>
                                  <Badge variant={task.status === 'completed' ? 'default' : 'outline'}>
                                    {task.status}
                                  </Badge>
                                </div>
                              );
                            })}
                          {tasks.filter(t => t.customerId === selectedCustomer.id).length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                              <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                              <p>No tasks for this customer</p>
                              <Button
                                variant="outline"
                                className="mt-4"
                                onClick={() => {
                                  setEditingTask(null);
                                  setShowTaskForm(true);
                                }}
                              >
                                <Plus className="w-4 h-4 mr-2" />
                                Create First Task
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="documents">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>Documents</CardTitle>
                            <CardDescription>Files and documents shared with this customer</CardDescription>
                          </div>
                          <Button>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                            <div className="flex items-center gap-3">
                              <FileText className="w-8 h-8 text-primary" />
                              <div>
                                <p className="font-semibold">Contract_Kitchen_Remodel.pdf</p>
                                <p className="text-xs text-muted-foreground">2.4 MB • Jan 12, 2025</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="icon">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon">
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="notes">
                    <div className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>General Notes</CardTitle>
                          <CardDescription>General information and notes about this customer</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={selectedCustomer.notes || ''}
                            placeholder="General notes about this customer..."
                            className="min-h-[200px] mb-4"
                            onChange={(e) => {
                              const updatedCustomer = { ...selectedCustomer, notes: e.target.value };
                              setSelectedCustomer(updatedCustomer);
                            }}
                          />
                          <Button
                            onClick={async () => {
                              try {
                                await crmStore.saveCustomer(selectedCustomer as CRMCustomer);
                                await loadCRMData();
                                toast.success('General notes saved');
                              } catch (error) {
                                toast.error('Failed to save notes');
                              }
                            }}
                          >
                            <Note className="w-4 h-4 mr-2" />
                            Save General Notes
                          </Button>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Meeting Notes</CardTitle>
                          <CardDescription>Detailed notes from meetings and interactions</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={selectedCustomer.meetingNotes || ''}
                            placeholder="Meeting notes, discussion points, decisions made..."
                            className="min-h-[200px] mb-4"
                            onChange={(e) => {
                              const updatedCustomer = { ...selectedCustomer, meetingNotes: e.target.value };
                              setSelectedCustomer(updatedCustomer);
                            }}
                          />
                          <Button
                            onClick={async () => {
                              try {
                                await crmStore.saveCustomer(selectedCustomer as CRMCustomer);
                                await loadCRMData();
                                toast.success('Meeting notes saved');
                              } catch (error) {
                                toast.error('Failed to save notes');
                              }
                            }}
                          >
                            <Note className="w-4 h-4 mr-2" />
                            Save Meeting Notes
                          </Button>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Internal Notes</CardTitle>
                          <CardDescription>Private internal notes (not visible to customer)</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={selectedCustomer.internalNotes || ''}
                            placeholder="Internal observations, strategies, sensitive information..."
                            className="min-h-[200px] mb-4"
                            onChange={(e) => {
                              const updatedCustomer = { ...selectedCustomer, internalNotes: e.target.value };
                              setSelectedCustomer(updatedCustomer);
                            }}
                          />
                          <Button
                            onClick={async () => {
                              try {
                                await crmStore.saveCustomer(selectedCustomer as CRMCustomer);
                                await loadCRMData();
                                toast.success('Internal notes saved');
                              } catch (error) {
                                toast.error('Failed to save notes');
                              }
                            }}
                          >
                            <Lock className="w-4 h-4 mr-2" />
                            Save Internal Notes
                          </Button>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Follow-Up Notes</CardTitle>
                          <CardDescription>Action items and follow-up reminders</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Textarea
                            value={selectedCustomer.followUpNotes || ''}
                            placeholder="Follow-up action items, promises made, next steps..."
                            className="min-h-[150px] mb-4"
                            onChange={(e) => {
                              const updatedCustomer = { ...selectedCustomer, followUpNotes: e.target.value };
                              setSelectedCustomer(updatedCustomer);
                            }}
                          />
                          <Button
                            onClick={async () => {
                              try {
                                await crmStore.saveCustomer(selectedCustomer as CRMCustomer);
                                await loadCRMData();
                                toast.success('Follow-up notes saved');
                              } catch (error) {
                                toast.error('Failed to save notes');
                              }
                            }}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Save Follow-Up Notes
                          </Button>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </TabsContent>

          {/* Deals View */}
          <TabsContent value="deals" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Deal Pipeline</CardTitle>
                    <CardDescription>Manage all your deals and opportunities</CardDescription>
                  </div>
                  <Button
                    onClick={() => {
                      if (customers.length === 0) {
                        toast.error('Please create a customer first');
                        return;
                      }
                      setEditingDeal(null);
                      setShowDealForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Deal
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {deals.length === 0 ? (
                  <div className="text-center py-12">
                    <Handshake className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">No deals yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first deal to start tracking opportunities</p>
                    <Button
                      onClick={() => {
                        if (customers.length === 0) {
                          toast.error('Please create a customer first');
                          return;
                        }
                        setEditingDeal(null);
                        setShowDealForm(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create First Deal
                    </Button>
                  </div>
                ) : (
                <div className="grid md:grid-cols-6 gap-4">
                  {['prospecting', 'qualification', 'proposal', 'negotiation', 'closed-won', 'closed-lost'].map((stage) => {
                    const stageDeals = deals.filter(d => d.stage === stage);
                    const stageValue = stageDeals.reduce((sum, d) => sum + d.value, 0);
                    return (
                      <div key={stage} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold capitalize">{stage.replace('-', ' ')}</h3>
                          <Badge variant="outline">{stageDeals.length}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">${stageValue.toLocaleString()}</p>
                        <ScrollArea className="h-[500px]">
                          <div className="space-y-2">
                            {stageDeals.map((deal) => (
                              <Card 
                                key={deal.id} 
                                className="p-3 cursor-pointer hover:shadow-md"
                                onClick={() => {
                                  setEditingDeal(deal);
                                  setShowDealForm(true);
                                }}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <h4 className="font-semibold text-sm flex-1">{deal.title}</h4>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      if (confirm('Delete this deal?')) {
                                        try {
                                          await crmStore.deleteDeal(deal.id);
                                          await loadCRMData();
                                          toast.success('Deal deleted');
                                        } catch (error) {
                                          toast.error('Failed to delete deal');
                                        }
                                      }
                                    }}
                                  >
                                    <Trash className="w-3 h-3" />
                                  </Button>
                                </div>
                                <p className="text-lg font-bold mb-2">${deal.value.toLocaleString()}</p>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs text-muted-foreground">{deal.customerName}</span>
                                  <Progress value={deal.probability} className="w-16 h-1.5" />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(deal.expectedCloseDate).toLocaleDateString()}
                                </p>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    );
                  })}
                </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pipeline View */}
          <TabsContent value="pipeline" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Visual Pipeline</CardTitle>
                <CardDescription>Drag and drop deals between stages</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-5 gap-4">
                  {['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed'].map((stage) => {
                    const stageDeals = deals.filter(d => {
                      const stageMap: Record<string, string[]> = {
                        'Lead': ['prospecting'],
                        'Qualified': ['qualification'],
                        'Proposal': ['proposal'],
                        'Negotiation': ['negotiation'],
                        'Closed': ['closed-won', 'closed-lost'],
                      };
                      return stageMap[stage]?.includes(d.stage) || false;
                    });
                    return (
                      <div key={stage} className="space-y-3">
                        <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
                          <h3 className="font-semibold">{stage}</h3>
                          <Badge>{stageDeals.length}</Badge>
                        </div>
                        <ScrollArea className="h-[600px]">
                          <div className="space-y-2">
                            {stageDeals.map((deal) => (
                              <Card key={deal.id} className="p-3 cursor-move hover:shadow-md">
                                <h4 className="font-semibold text-sm mb-1">{deal.title}</h4>
                                <p className="text-lg font-bold mb-2">${deal.value.toLocaleString()}</p>
                                <p className="text-xs text-muted-foreground mb-2">{deal.customerName}</p>
                                <div className="flex items-center justify-between">
                                  <Progress value={deal.probability} className="w-20 h-1.5" />
                                  <span className="text-xs font-semibold">{deal.probability}%</span>
                                </div>
                              </Card>
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tasks View */}
          <TabsContent value="tasks" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Task Management</CardTitle>
                    <CardDescription>Organize and track all your tasks</CardDescription>
                  </div>
                  <Button
                    onClick={() => {
                      setEditingTask(null);
                      setShowTaskForm(true);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Task
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="all" className="space-y-4">
                  <TabsList>
                    <TabsTrigger value="all">All Tasks</TabsTrigger>
                    <TabsTrigger value="my-tasks">My Tasks</TabsTrigger>
                    <TabsTrigger value="overdue">Overdue</TabsTrigger>
                    <TabsTrigger value="today">Today</TabsTrigger>
                    <TabsTrigger value="this-week">This Week</TabsTrigger>
                  </TabsList>
                  <TabsContent value="all">
                    <div className="space-y-3">
                      {tasks.map((task) => {
                        const customer = customers.find(c => c.id === task.customerId);
                        const getPriorityColor = () => {
                          switch (task.priority) {
                            case 'urgent': return 'bg-red-500';
                            case 'high': return 'bg-orange-500';
                            case 'medium': return 'bg-yellow-500';
                            case 'low': return 'bg-blue-500';
                            default: return 'bg-gray-500';
                          }
                        };
                        const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';
                        return (
                          <Card key={task.id} className={`p-4 ${isOverdue ? 'border-red-500' : ''}`}>
                            <div className="flex items-start gap-4">
                              <div className={`w-3 h-3 rounded-full ${getPriorityColor()} mt-2`} />
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-3">
                                    <h4 className="font-semibold">{task.title}</h4>
                                    {isOverdue && (
                                      <Badge variant="destructive">Overdue</Badge>
                                    )}
                                    <Badge variant={task.status === 'completed' ? 'default' : 'outline'}>
                                      {task.status}
                                    </Badge>
                                  </div>
                                  <span className="text-sm text-muted-foreground">
                                    {new Date(task.dueDate).toLocaleDateString()}
                                  </span>
                                </div>
                                {customer && (
                                  <p className="text-sm text-muted-foreground mb-2">
                                    Customer: {customer.name}
                                  </p>
                                )}
                                <p className="text-sm text-muted-foreground">{task.description}</p>
                                <div className="flex items-center gap-4 mt-3">
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Clock className="w-3 h-3" />
                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Users className="w-3 h-3" />
                                    {task.assignedTo}
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button variant="ghost" size="icon">
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon">
                                  <Gear className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Emails View */}
          <TabsContent value="emails" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Email Campaigns</CardTitle>
                    <CardDescription>Track email performance and engagement</CardDescription>
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Campaign
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Open Rate</span>
                      <Envelope className="w-5 h-5 text-blue-500" />
                    </div>
                    <p className="text-3xl font-bold">72%</p>
                    <p className="text-xs text-muted-foreground mt-1">+5% this month</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Click Rate</span>
                      <Link className="w-5 h-5 text-green-500" />
                    </div>
                    <p className="text-3xl font-bold">28%</p>
                    <p className="text-xs text-muted-foreground mt-1">+3% this month</p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Reply Rate</span>
                      <PaperPlaneTilt className="w-5 h-5 text-purple-500" />
                    </div>
                    <p className="text-3xl font-bold">15%</p>
                    <p className="text-xs text-muted-foreground mt-1">+2% this month</p>
                  </Card>
                </div>
                <div className="space-y-4">
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold">Project Proposal - Kitchen Remodel</h4>
                          <Badge variant="outline">Sent</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Sent to Sarah Johnson on Jan 12, 2025
                        </p>
                        <div className="grid md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Open Rate</p>
                            <p className="font-bold">87%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Click Rate</p>
                            <p className="font-bold">34%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Replied</p>
                            <p className="font-bold text-green-500">Yes</p>
                          </div>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics View */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trends</CardTitle>
                  <CardDescription>Monthly revenue over the last 12 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] flex items-center justify-center bg-muted/50 rounded-lg">
                    <div className="text-center">
                      <ChartLine className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Revenue chart visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Deal Funnel</CardTitle>
                  <CardDescription>Conversion rates by stage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] flex items-center justify-center bg-muted/50 rounded-lg">
                    <div className="text-center">
                      <Funnel className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Funnel visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold mb-2">{conversionRate.toFixed(1)}%</p>
                    <p className="text-sm text-muted-foreground">Win Rate</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold mb-2">{avgDealSize.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Avg Deal Size</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold mb-2">18</p>
                    <p className="text-sm text-muted-foreground">Days to Close</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold mb-2">$1.2M</p>
                    <p className="text-sm text-muted-foreground">Forecasted Revenue</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Automation View */}
          <TabsContent value="automation" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Workflow Automation</CardTitle>
                    <CardDescription>Automate repetitive tasks and follow-ups</CardDescription>
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Workflow
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Lightning className="w-5 h-5 text-yellow-500" />
                          <h4 className="font-semibold">Welcome Email Sequence</h4>
                          <Badge variant="outline" className="bg-green-500/10 text-green-500">
                            Active
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Automatically send welcome emails to new customers
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">Trigger: New customer signup</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">Actions: Send 3 emails over 7 days</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Switch defaultChecked />
                        <Button variant="ghost" size="icon">
                          <Gear className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Lightning className="w-5 h-5 text-yellow-500" />
                          <h4 className="font-semibold">Follow-up Reminder</h4>
                          <Badge variant="outline" className="bg-green-500/10 text-green-500">
                            Active
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Create tasks for follow-ups 7 days after last contact
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">Trigger: 7 days after last contact</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">Actions: Create follow-up task</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Switch defaultChecked />
                        <Button variant="ghost" size="icon">
                          <Gear className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Lightning className="w-5 h-5 text-yellow-500" />
                          <h4 className="font-semibold">Deal Stage Automation</h4>
                          <Badge variant="outline" className="bg-green-500/10 text-green-500">
                            Active
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Automatically move deals based on activity
                        </p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">Trigger: Deal activity</span>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-muted-foreground">Actions: Update deal stage</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Switch defaultChecked />
                        <Button variant="ghost" size="icon">
                          <Gear className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Customer Form Dialog */}
      <Dialog open={showCustomerForm} onOpenChange={setShowCustomerForm}>
        <DialogContent className="max-w-[98vw] w-[98vw] max-h-[98vh] h-[98vh] overflow-hidden flex flex-col p-8">
          <DialogHeader className="flex-shrink-0 pb-4">
            <DialogTitle className="text-2xl">
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </DialogTitle>
            <DialogDescription className="text-base">
              {editingCustomer ? 'Update comprehensive customer information' : 'Create a new customer record with complete details'}
            </DialogDescription>
          </DialogHeader>
          <CustomerForm
            customer={editingCustomer}
            onSave={async (customerData) => {
              try {
                const customerToSave: CRMCustomer = {
                  ...customerData,
                  id: editingCustomer?.id || `customer-${Date.now()}`,
                  userId: currentUserId || 'current-user',
                  lastActivity: new Date().toISOString(),
                  createdAt: editingCustomer?.createdAt || new Date().toISOString(),
                  // Ensure required fields
                  name: customerData.name || 'Unknown',
                  email: customerData.email || '',
                  phone: customerData.phone || '',
                  location: customerData.location || '',
                  status: customerData.status || 'lead',
                  source: customerData.source || 'Manual',
                  stage: customerData.stage || 'prospecting',
                  owner: customerData.owner || 'You',
                  tags: customerData.tags || [],
                  notes: customerData.notes || '',
                  totalSpent: customerData.totalSpent || 0,
                  jobsCompleted: customerData.jobsCompleted || 0,
                  averageRating: customerData.averageRating || 0,
                  lifetimeValue: customerData.lifetimeValue || 0,
                  probability: customerData.probability || 0,
                  estimatedValue: customerData.estimatedValue || 0,
                  lastContact: customerData.lastContact || new Date().toISOString().split('T')[0],
                  nextFollowUp: customerData.nextFollowUp || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                };
                await crmStore.saveCustomer(customerToSave);
                await loadCRMData();
                setShowCustomerForm(false);
                setEditingCustomer(null);
                toast.success(editingCustomer ? 'Customer updated successfully' : 'Customer created successfully');
              } catch (error) {
                toast.error('Failed to save customer');
                console.error(error);
              }
            }}
            onCancel={() => {
              setShowCustomerForm(false);
              setEditingCustomer(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Deal Form Dialog */}
      <Dialog open={showDealForm} onOpenChange={setShowDealForm}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingDeal ? 'Edit Deal' : 'Create New Deal'}</DialogTitle>
            <DialogDescription>
              {editingDeal ? 'Update deal information' : 'Create a new deal for a customer'}
            </DialogDescription>
          </DialogHeader>
          <DealForm
            deal={editingDeal}
            customers={customers}
            onSave={async (dealData) => {
              try {
                const dealToSave: CRMDeal = {
                  ...dealData,
                  id: editingDeal?.id || `deal-${Date.now()}`,
                  userId: currentUserId || 'current-user',
                  updatedAt: new Date().toISOString(),
                  createdAt: editingDeal?.createdAt || new Date().toISOString(),
                  // Ensure required fields
                  customerId: dealData.customerId || '',
                  customerName: dealData.customerName || '',
                  title: dealData.title || 'New Deal',
                  value: dealData.value || 0,
                  stage: dealData.stage || 'prospecting',
                  probability: dealData.probability || 0,
                  expectedCloseDate: dealData.expectedCloseDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                  notes: dealData.notes || '',
                  owner: dealData.owner || 'You',
                };
                await crmStore.saveDeal(dealToSave);
                await loadCRMData();
                setShowDealForm(false);
                setEditingDeal(null);
                toast.success(editingDeal ? 'Deal updated successfully' : 'Deal created successfully');
              } catch (error) {
                toast.error('Failed to save deal');
                console.error(error);
              }
            }}
            onCancel={() => {
              setShowDealForm(false);
              setEditingDeal(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Task Form Dialog */}
      <Dialog open={showTaskForm} onOpenChange={setShowTaskForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
            <DialogDescription>
              {editingTask ? 'Update task information' : 'Create a new task'}
            </DialogDescription>
          </DialogHeader>
          <TaskForm
            task={editingTask}
            customers={customers}
            deals={deals}
            onSave={async (taskData) => {
              try {
                const taskToSave: CRMTask = {
                  ...taskData,
                  id: editingTask?.id || `task-${Date.now()}`,
                  userId: currentUserId || 'current-user',
                  // Ensure required fields
                  title: taskData.title || 'New Task',
                  customerId: taskData.customerId || '',
                  dueDate: taskData.dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                  priority: taskData.priority || 'medium',
                  status: taskData.status || 'not-started',
                  assignedTo: taskData.assignedTo || 'You',
                  description: taskData.description || '',
                };
                await crmStore.saveTask(taskToSave);
                await loadCRMData();
                setShowTaskForm(false);
                setEditingTask(null);
                toast.success(editingTask ? 'Task updated successfully' : 'Task created successfully');
              } catch (error) {
                toast.error('Failed to save task');
                console.error(error);
              }
            }}
            onCancel={() => {
              setShowTaskForm(false);
              setEditingTask(null);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Activity Form Dialog */}
      <Dialog open={showActivityForm} onOpenChange={setShowActivityForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Log Activity</DialogTitle>
            <DialogDescription>
              Record an activity for this customer
            </DialogDescription>
          </DialogHeader>
          <ActivityForm
            customerId={selectedCustomer?.id || ''}
            onSave={async (activityData) => {
              try {
                const activityToSave: CRMActivity = {
                  ...activityData,
                  id: `activity-${Date.now()}`,
                  userId: currentUserId || 'current-user',
                  date: new Date().toISOString(),
                  // Ensure required fields
                  type: activityData.type || 'note',
                  customerId: activityData.customerId || selectedCustomer?.id || '',
                  description: activityData.description || '',
                  outcome: activityData.outcome || '',
                };
                await crmStore.saveActivity(activityToSave);
                await loadCRMData();
                setShowActivityForm(false);
                toast.success('Activity logged successfully');
              } catch (error) {
                toast.error('Failed to save activity');
                console.error(error);
              }
            }}
            onCancel={() => setShowActivityForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Import Customers Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Import Customers</DialogTitle>
            <DialogDescription>
              Import customers from CSV or JSON file. Preview your data before importing.
            </DialogDescription>
          </DialogHeader>
          <ImportCustomerForm
            onImport={async (importedCustomers) => {
              try {
                let imported = 0;
                let errors = 0;
                for (const customer of importedCustomers) {
                  try {
                    const customerToSave: CRMCustomer = {
                      ...customer,
                      id: customer.id || `customer-${Date.now()}-${Math.random()}`,
                      userId: currentUserId,
                      createdAt: customer.createdAt || new Date().toISOString(),
                      lastActivity: new Date().toISOString(),
                      // Ensure required fields
                      name: customer.name || 'Unknown',
                      email: customer.email || '',
                      phone: customer.phone || '',
                      location: customer.location || '',
                      status: customer.status || 'lead',
                      source: customer.source || 'Import',
                      stage: customer.stage || 'prospecting',
                      owner: customer.owner || 'You',
                      tags: customer.tags || [],
                      totalSpent: customer.totalSpent || 0,
                      jobsCompleted: customer.jobsCompleted || 0,
                      averageRating: customer.averageRating || 0,
                      lifetimeValue: customer.lifetimeValue || 0,
                      probability: customer.probability || 0,
                      estimatedValue: customer.estimatedValue || 0,
                      lastContact: customer.lastContact || new Date().toISOString().split('T')[0],
                      nextFollowUp: customer.nextFollowUp || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    };
                    await crmStore.saveCustomer(customerToSave);
                    imported++;
                  } catch (error) {
                    errors++;
                    console.error('Failed to import customer:', error);
                  }
                }
                await loadCRMData();
                setShowImportDialog(false);
                setImportPreview([]);
                setImportFile(null);
                toast.success(`Successfully imported ${imported} customer(s)${errors > 0 ? `. ${errors} failed.` : ''}`);
              } catch (error) {
                toast.error('Failed to import customers');
                console.error(error);
              }
            }}
            onCancel={() => {
              setShowImportDialog(false);
              setImportPreview([]);
              setImportFile(null);
            }}
            preview={importPreview}
            onPreviewChange={setImportPreview}
            file={importFile}
            onFileChange={setImportFile}
          />
        </DialogContent>
      </Dialog>

      {/* Invite Contractor Dialog */}
      <Dialog open={showInviteContractorDialog} onOpenChange={setShowInviteContractorDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Invite Contractor to Network</DialogTitle>
            <DialogDescription>
              Send an invitation to a contractor to join your contractor network
            </DialogDescription>
          </DialogHeader>
          <InviteContractorForm
            onInvite={async (inviteData) => {
              try {
                // Simulate sending invitation
                await new Promise(resolve => setTimeout(resolve, 1000));
                toast.success(`Invitation sent to ${inviteData.email || inviteData.phone || 'contractor'}`);
                setShowInviteContractorDialog(false);
              } catch (error) {
                toast.error('Failed to send invitation');
                console.error(error);
              }
            }}
            onCancel={() => setShowInviteContractorDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Enterprise-Grade Customer Form Component
function CustomerForm({ customer, onSave, onCancel }: { customer: Customer | null; onSave: (data: Partial<CRMCustomer>) => Promise<void>; onCancel: () => void }) {
  const [activeTab, setActiveTab] = useState<'basic' | 'contact' | 'meeting' | 'notes' | 'business'>('basic');
  const [formData, setFormData] = useState<Partial<CRMCustomer>>(customer || {
    name: '',
    email: '',
    phone: '',
    location: '',
    status: 'lead',
    company: '',
    jobTitle: '',
    source: 'Manual',
    probability: 0,
    estimatedValue: 0,
    stage: 'prospecting',
    tags: [],
    notes: '',
    totalSpent: 0,
    jobsCompleted: 0,
    averageRating: 0,
    lifetimeValue: 0,
    lastContact: new Date().toISOString().split('T')[0],
    nextFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    owner: 'You',
    createdAt: new Date().toISOString(),
    lastActivity: new Date().toISOString(),
  });

  return (
    <div className="space-y-6 py-6 max-h-[calc(98vh-200px)] overflow-y-auto px-4">
      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-5 h-12">
          <TabsTrigger value="basic" className="text-base">Basic Info</TabsTrigger>
          <TabsTrigger value="contact" className="text-base">Contact</TabsTrigger>
          <TabsTrigger value="meeting" className="text-base">First Meeting</TabsTrigger>
          <TabsTrigger value="notes" className="text-base">Notes</TabsTrigger>
          <TabsTrigger value="business" className="text-base">Business</TabsTrigger>
        </TabsList>

        {/* Basic Information Tab */}
        <TabsContent value="basic" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Personal Information</Label>
            </div>
            <div>
              <Label>Full Name *</Label>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                className="h-11"
              />
            </div>
            <div>
              <Label>Email Address *</Label>
              <Input
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.doe@example.com"
                className="h-11"
              />
            </div>
            <div>
              <Label>Primary Phone *</Label>
              <Input
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(555) 123-4567"
                className="h-11"
              />
            </div>
            <div>
              <Label>Secondary Phone</Label>
              <Input
                value={formData.phoneSecondary || ''}
                onChange={(e) => setFormData({ ...formData, phoneSecondary: e.target.value })}
                placeholder="(555) 987-6543"
                className="h-11"
              />
            </div>
            <div>
              <Label>Location / City</Label>
              <Input
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Austin, TX"
                className="h-11"
              />
            </div>
            <div>
              <Label>Website</Label>
              <Input
                type="url"
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                placeholder="https://example.com"
                className="h-11"
              />
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-base font-semibold">Company Information</Label>
            </div>
            <div>
              <Label>Company Name</Label>
              <Input
                value={formData.company || ''}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Acme Corporation"
                className="h-11"
              />
            </div>
            <div>
              <Label>Job Title / Role</Label>
              <Input
                value={formData.jobTitle || ''}
                onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                placeholder="Project Manager"
                className="h-11"
              />
            </div>
            <div>
              <Label>Department</Label>
              <Input
                value={formData.department || ''}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Operations"
                className="h-11"
              />
            </div>
            <div>
              <Label>Industry</Label>
              <Select value={formData.industry || ''} onValueChange={(value) => setFormData({ ...formData, industry: value })}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="construction">Construction</SelectItem>
                  <SelectItem value="real-estate">Real Estate</SelectItem>
                  <SelectItem value="retail">Retail</SelectItem>
                  <SelectItem value="manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Company Size</Label>
              <Select value={formData.companySize || ''} onValueChange={(value) => setFormData({ ...formData, companySize: value })}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="500+">500+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-base font-semibold">Status & Pipeline</Label>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status || 'lead'} onValueChange={(value) => setFormData({ ...formData, status: value as any })}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lead">Lead</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="proposal">Proposal</SelectItem>
                  <SelectItem value="negotiation">Negotiation</SelectItem>
                  <SelectItem value="won">Won</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="at-risk">At Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Lead Source</Label>
              <Select value={formData.source || 'Manual'} onValueChange={(value) => setFormData({ ...formData, source: value })}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Manual">Manual Entry</SelectItem>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Social Media">Social Media</SelectItem>
                  <SelectItem value="Email Campaign">Email Campaign</SelectItem>
                  <SelectItem value="Trade Show">Trade Show</SelectItem>
                  <SelectItem value="Cold Call">Cold Call</SelectItem>
                  <SelectItem value="Partner">Partner</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Source Details</Label>
              <Input
                value={formData.sourceDetails || ''}
                onChange={(e) => setFormData({ ...formData, sourceDetails: e.target.value })}
                placeholder="Additional details about the source"
                className="h-11"
              />
            </div>
            <div>
              <Label>Tags (comma-separated)</Label>
              <Input
                value={formData.tags?.join(', ') || ''}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map(t => t.trim()).filter(t => t) })}
                placeholder="high-value, repeat-customer, referral"
                className="h-11"
              />
            </div>
          </div>
        </TabsContent>

        {/* Contact Information Tab */}
        <TabsContent value="contact" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Address Information</Label>
            </div>
            <div className="md:col-span-2">
              <Label>Street Address</Label>
              <Input
                value={formData.address?.street || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  address: { ...formData.address, street: e.target.value } 
                })}
                placeholder="123 Main Street"
                className="h-11"
              />
            </div>
            <div>
              <Label>City</Label>
              <Input
                value={formData.address?.city || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  address: { ...formData.address, city: e.target.value } 
                })}
                placeholder="Austin"
                className="h-11"
              />
            </div>
            <div>
              <Label>State</Label>
              <Input
                value={formData.address?.state || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  address: { ...formData.address, state: e.target.value } 
                })}
                placeholder="TX"
                className="h-11"
              />
            </div>
            <div>
              <Label>ZIP Code</Label>
              <Input
                value={formData.address?.zipCode || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  address: { ...formData.address, zipCode: e.target.value } 
                })}
                placeholder="78701"
                className="h-11"
              />
            </div>
            <div>
              <Label>Country</Label>
              <Input
                value={formData.address?.country || 'United States'}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  address: { ...formData.address, country: e.target.value } 
                })}
                placeholder="United States"
                className="h-11"
              />
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-base font-semibold">Communication Preferences</Label>
            </div>
            <div>
              <Label>Preferred Contact Method</Label>
              <Select value={formData.preferredContactMethod || ''} onValueChange={(value) => setFormData({ ...formData, preferredContactMethod: value as any })}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="text">Text Message</SelectItem>
                  <SelectItem value="in-person">In-Person</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Contact Frequency</Label>
              <Select value={formData.contactFrequency || ''} onValueChange={(value) => setFormData({ ...formData, contactFrequency: value as any })}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="as-needed">As Needed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label className="text-base font-semibold">Social Media & Online Presence</Label>
            </div>
            <div>
              <Label>LinkedIn</Label>
              <Input
                value={formData.socialLinks?.linkedin || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  socialLinks: { ...formData.socialLinks, linkedin: e.target.value } 
                })}
                placeholder="https://linkedin.com/in/username"
                className="h-11"
              />
            </div>
            <div>
              <Label>Facebook</Label>
              <Input
                value={formData.socialLinks?.facebook || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  socialLinks: { ...formData.socialLinks, facebook: e.target.value } 
                })}
                placeholder="https://facebook.com/username"
                className="h-11"
              />
            </div>
            <div>
              <Label>Twitter/X</Label>
              <Input
                value={formData.socialLinks?.twitter || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  socialLinks: { ...formData.socialLinks, twitter: e.target.value } 
                })}
                placeholder="https://twitter.com/username"
                className="h-11"
              />
            </div>
            <div>
              <Label>Instagram</Label>
              <Input
                value={formData.socialLinks?.instagram || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  socialLinks: { ...formData.socialLinks, instagram: e.target.value } 
                })}
                placeholder="https://instagram.com/username"
                className="h-11"
              />
            </div>
          </div>
        </TabsContent>

        {/* First Meeting Tab */}
        <TabsContent value="meeting" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">First Contact & Meeting Information</Label>
              <p className="text-sm text-muted-foreground mt-1">
                Capture details about where and when you first met this customer
              </p>
            </div>
            <div>
              <Label>Where Did You Meet? *</Label>
              <Textarea
                value={formData.whereMet || ''}
                onChange={(e) => setFormData({ ...formData, whereMet: e.target.value })}
                placeholder="e.g., Trade show at Austin Convention Center, Coffee shop on Main Street, Referred by John Smith, LinkedIn message..."
                rows={3}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Quick description of where you first met or made contact
              </p>
            </div>
            <div>
              <Label>When Did You Meet? *</Label>
              <Input
                type="date"
                value={formData.whenMet || ''}
                onChange={(e) => setFormData({ ...formData, whenMet: e.target.value })}
                className="h-11"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Date of first contact or meeting
              </p>
            </div>
            <div>
              <Label>First Contact Date</Label>
              <Input
                type="date"
                value={formData.firstContactDate || ''}
                onChange={(e) => setFormData({ ...formData, firstContactDate: e.target.value })}
                className="h-11"
              />
            </div>
            <div>
              <Label>First Contact Method</Label>
              <Select value={formData.firstContactMethod || ''} onValueChange={(value) => setFormData({ ...formData, firstContactMethod: value as any })}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="phone">Phone Call</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="social-media">Social Media</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="trade-show">Trade Show</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label>First Contact Notes</Label>
              <Textarea
                value={formData.firstContactNotes || ''}
                onChange={(e) => setFormData({ ...formData, firstContactNotes: e.target.value })}
                placeholder="Detailed notes about the first meeting or contact. What did you discuss? What were their needs? What was their interest level?"
                rows={5}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Capture important details from your first interaction
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes" className="space-y-6 mt-6">
          <div className="space-y-6">
            <div>
              <Label className="text-lg font-semibold mb-2 block">General Notes</Label>
              <Textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="General notes about this customer. Keep track of important information, preferences, and any relevant details..."
                rows={6}
                className="resize-none"
              />
            </div>

            <Separator />

            <div>
              <Label className="text-base font-semibold mb-2 block">Meeting Notes</Label>
              <Textarea
                value={formData.meetingNotes || ''}
                onChange={(e) => setFormData({ ...formData, meetingNotes: e.target.value })}
                placeholder="Detailed meeting notes. Document discussions, decisions, action items, and follow-ups from meetings..."
                rows={6}
                className="resize-none"
              />
            </div>

            <Separator />

            <div>
              <Label className="text-base font-semibold mb-2 block">Internal Notes</Label>
              <Textarea
                value={formData.internalNotes || ''}
                onChange={(e) => setFormData({ ...formData, internalNotes: e.target.value })}
                placeholder="Internal/private notes. Information that should not be shared with the customer. Internal observations, strategies, or sensitive information..."
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground mt-1">
                These notes are private and for internal use only
              </p>
            </div>

            <Separator />

            <div>
              <Label className="text-base font-semibold mb-2 block">Follow-Up Notes</Label>
              <Textarea
                value={formData.followUpNotes || ''}
                onChange={(e) => setFormData({ ...formData, followUpNotes: e.target.value })}
                placeholder="Follow-up action items and reminders. What needs to be done next? What promises were made? What should be followed up on?"
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
        </TabsContent>

        {/* Business Tab */}
        <TabsContent value="business" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Business Metrics & Forecasting</Label>
            </div>
            <div>
              <Label>Probability (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.probability || 0}
                onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Estimated Deal Value ($)</Label>
              <Input
                type="number"
                value={formData.estimatedValue || 0}
                onChange={(e) => setFormData({ ...formData, estimatedValue: parseFloat(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Lead Score</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={formData.leadScore || 0}
                onChange={(e) => setFormData({ ...formData, leadScore: parseInt(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Total Spent ($)</Label>
              <Input
                type="number"
                value={formData.totalSpent || 0}
                onChange={(e) => setFormData({ ...formData, totalSpent: parseFloat(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Lifetime Value ($)</Label>
              <Input
                type="number"
                value={formData.lifetimeValue || 0}
                onChange={(e) => setFormData({ ...formData, lifetimeValue: parseFloat(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Jobs Completed</Label>
              <Input
                type="number"
                value={formData.jobsCompleted || 0}
                onChange={(e) => setFormData({ ...formData, jobsCompleted: parseInt(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Average Rating</Label>
              <Input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={formData.averageRating || 0}
                onChange={(e) => setFormData({ ...formData, averageRating: parseFloat(e.target.value) || 0 })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Last Contact Date</Label>
              <Input
                type="date"
                value={formData.lastContact || ''}
                onChange={(e) => setFormData({ ...formData, lastContact: e.target.value })}
                className="h-11"
              />
            </div>
            <div>
              <Label>Next Follow-Up Date</Label>
              <Input
                type="date"
                value={formData.nextFollowUp || ''}
                onChange={(e) => setFormData({ ...formData, nextFollowUp: e.target.value })}
                className="h-11"
              />
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.decisionMaker || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, decisionMaker: checked })}
                />
                <Label>Decision Maker</Label>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                This contact has decision-making authority
              </p>
            </div>
            <div className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.budgetAuthority || false}
                  onCheckedChange={(checked) => setFormData({ ...formData, budgetAuthority: checked })}
                />
                <Label>Budget Authority</Label>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                This contact controls the budget
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter className="sticky bottom-0 bg-background pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={!formData.name || !formData.email}>
          <Save className="w-4 h-4 mr-2" />
          {customer ? 'Update' : 'Create'} Customer
        </Button>
      </DialogFooter>
    </div>
  );
}

// Deal Form Component
function DealForm({ deal, customers, onSave, onCancel }: { deal: Deal | null; customers: Customer[]; onSave: (data: Partial<Deal>) => Promise<void>; onCancel: () => void }) {
  const [formData, setFormData] = useState<Partial<Deal>>(deal || {
    customerId: '',
    customerName: '',
    title: '',
    value: 0,
    stage: 'prospecting',
    probability: 0,
    expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  return (
    <div className="space-y-4 py-4">
      <div>
        <Label>Customer *</Label>
        <Select value={formData.customerId || ''} onValueChange={(value) => {
          const customer = customers.find(c => c.id === value);
          setFormData({ ...formData, customerId: value, customerName: customer?.name || '' });
        }}>
          <SelectTrigger>
            <SelectValue placeholder="Select customer" />
          </SelectTrigger>
          <SelectContent>
            {customers.map(c => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Deal Title *</Label>
        <Input
          value={formData.title || ''}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Kitchen Remodel - Full Renovation"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Deal Value ($) *</Label>
          <Input
            type="number"
            value={formData.value || 0}
            onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div>
          <Label>Probability (%)</Label>
          <Input
            type="number"
            min="0"
            max="100"
            value={formData.probability || 0}
            onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) || 0 })}
          />
        </div>
        <div>
          <Label>Stage</Label>
          <Select value={formData.stage || 'prospecting'} onValueChange={(value) => setFormData({ ...formData, stage: value as any })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="prospecting">Prospecting</SelectItem>
              <SelectItem value="qualification">Qualification</SelectItem>
              <SelectItem value="proposal">Proposal</SelectItem>
              <SelectItem value="negotiation">Negotiation</SelectItem>
              <SelectItem value="closed-won">Closed Won</SelectItem>
              <SelectItem value="closed-lost">Closed Lost</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Expected Close Date</Label>
          <Input
            type="date"
            value={formData.expectedCloseDate || ''}
            onChange={(e) => setFormData({ ...formData, expectedCloseDate: e.target.value })}
          />
        </div>
      </div>
      <div>
        <Label>Notes</Label>
        <Textarea
          value={formData.notes || ''}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Deal notes..."
          rows={3}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={!formData.customerId || !formData.title || !formData.value}>
          {deal ? 'Update' : 'Create'} Deal
        </Button>
      </DialogFooter>
    </div>
  );
}

// Task Form Component
function TaskForm({ task, customers, deals, onSave, onCancel }: { task: Task | null; customers: Customer[]; deals: Deal[]; onSave: (data: Partial<Task>) => Promise<void>; onCancel: () => void }) {
  const [formData, setFormData] = useState<Partial<Task>>(task || {
    title: '',
    customerId: '',
    dealId: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    priority: 'medium',
    status: 'not-started',
    description: '',
  });

  return (
    <div className="space-y-4 py-4">
      <div>
        <Label>Task Title *</Label>
        <Input
          value={formData.title || ''}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g., Follow up with customer"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Related Customer</Label>
          <Select value={formData.customerId || ''} onValueChange={(value) => setFormData({ ...formData, customerId: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select customer (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">None</SelectItem>
              {customers.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Related Deal</Label>
          <Select value={formData.dealId || ''} onValueChange={(value) => setFormData({ ...formData, dealId: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select deal (optional)" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">None</SelectItem>
              {deals.map(d => (
                <SelectItem key={d.id} value={d.id}>{d.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Due Date *</Label>
          <Input
            type="date"
            value={formData.dueDate || ''}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          />
        </div>
        <div>
          <Label>Priority</Label>
          <Select value={formData.priority || 'medium'} onValueChange={(value) => setFormData({ ...formData, priority: value as any })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Status</Label>
          <Select value={formData.status || 'not-started'} onValueChange={(value) => setFormData({ ...formData, status: value as any })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="not-started">Not Started</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label>Description</Label>
        <Textarea
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Task description..."
          rows={3}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={!formData.title || !formData.dueDate}>
          {task ? 'Update' : 'Create'} Task
        </Button>
      </DialogFooter>
    </div>
  );
}

// Activity Form Component
function ActivityForm({ customerId, onSave, onCancel }: { customerId: string; onSave: (data: Partial<CRMActivity>) => Promise<void>; onCancel: () => void }) {
  const [formData, setFormData] = useState<Partial<CRMActivity>>({
    type: 'note',
    description: '',
    outcome: '',
    customerId,
  });

  return (
    <div className="space-y-4 py-4">
      <div>
        <Label>Activity Type *</Label>
        <Select value={formData.type || 'note'} onValueChange={(value) => setFormData({ ...formData, type: value as any })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="call">Call</SelectItem>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="meeting">Meeting</SelectItem>
            <SelectItem value="note">Note</SelectItem>
            <SelectItem value="task">Task</SelectItem>
            <SelectItem value="deal">Deal Update</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Description *</Label>
        <Textarea
          value={formData.description || ''}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe the activity..."
          rows={4}
        />
      </div>
      <div>
        <Label>Outcome</Label>
        <Textarea
          value={formData.outcome || ''}
          onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
          placeholder="What was the result?"
          rows={2}
        />
      </div>
      {(formData.type === 'call' || formData.type === 'meeting') && (
        <div>
          <Label>Duration (minutes)</Label>
          <Input
            type="number"
            value={formData.duration || ''}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || undefined })}
            placeholder="Duration in minutes"
          />
        </div>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSave(formData)} disabled={!formData.description}>
          Log Activity
        </Button>
      </DialogFooter>
    </div>
  );
}

// Import Customer Form Component
function ImportCustomerForm({ 
  onImport, 
  onCancel, 
  preview, 
  onPreviewChange, 
  file, 
  onFileChange 
}: { 
  onImport: (customers: Partial<CRMCustomer>[]) => Promise<void>; 
  onCancel: () => void;
  preview: Partial<CRMCustomer>[];
  onPreviewChange: (preview: Partial<CRMCustomer>[]) => void;
  file: File | null;
  onFileChange: (file: File | null) => void;
}) {
  const [parsing, setParsing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    onFileChange(uploadedFile);
    setParsing(true);

    try {
      const text = await uploadedFile.text();
      let parsed: any[] = [];

      if (uploadedFile.name.endsWith('.json')) {
        parsed = JSON.parse(text);
      } else if (uploadedFile.name.endsWith('.csv')) {
        // Simple CSV parsing
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        parsed = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          const obj: any = {};
          headers.forEach((header, i) => {
            obj[header] = values[i] || '';
          });
          return obj;
        });
      }

      // Map to CRMCustomer format
      const mapped = parsed.map((item: any) => ({
        name: item.name || item.Name || '',
        email: item.email || item.Email || '',
        phone: item.phone || item.Phone || '',
        location: item.location || item.Location || item.city || item.City || '',
        company: item.company || item.Company || '',
        jobTitle: item.jobTitle || item['Job Title'] || item.job_title || '',
        status: (item.status || item.Status || 'lead') as CRMCustomer['status'],
        source: item.source || item.Source || 'Import',
        notes: item.notes || item.Notes || item.description || item.Description || '',
        tags: item.tags ? (Array.isArray(item.tags) ? item.tags : item.tags.split(',').map((t: string) => t.trim())) : [],
        totalSpent: parseFloat(item.totalSpent || item['Total Spent'] || item.total_spent || '0') || 0,
        jobsCompleted: parseInt(item.jobsCompleted || item['Jobs Completed'] || item.jobs_completed || '0') || 0,
        averageRating: parseFloat(item.averageRating || item['Average Rating'] || item.average_rating || '0') || 0,
        lifetimeValue: parseFloat(item.lifetimeValue || item['Lifetime Value'] || item.lifetime_value || '0') || 0,
      }));

      onPreviewChange(mapped);
    } catch (error) {
      toast.error('Failed to parse file');
      console.error(error);
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Upload File (CSV or JSON)</Label>
        <Input
          type="file"
          accept=".csv,.json"
          onChange={handleFileUpload}
          disabled={parsing}
        />
        {parsing && <p className="text-sm text-muted-foreground mt-2">Parsing file...</p>}
      </div>

      {preview.length > 0 && (
        <div>
          <Label>Preview ({preview.length} customers)</Label>
          <ScrollArea className="h-[300px] border rounded-lg p-4">
            <div className="space-y-2">
              {preview.map((customer, index) => (
                <div key={index} className="p-2 border rounded text-sm">
                  <p className="font-semibold">{customer.name || 'Unnamed'}</p>
                  <p className="text-muted-foreground">{customer.email || 'No email'}</p>
                  <p className="text-muted-foreground">{customer.phone || 'No phone'}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button 
          onClick={() => onImport(preview)} 
          disabled={preview.length === 0 || parsing}
        >
          Import {preview.length} Customer{preview.length !== 1 ? 's' : ''}
        </Button>
      </DialogFooter>
    </div>
  );
}

// Invite Contractor Form Component
function InviteContractorForm({ 
  onInvite, 
  onCancel 
}: { 
  onInvite: (data: { email?: string; phone?: string; name?: string }) => Promise<void>; 
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({ email: '', phone: '', name: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!formData.email && !formData.phone) {
      toast.error('Please provide either an email or phone number');
      return;
    }

    setSending(true);
    try {
      await onInvite(formData);
      setFormData({ email: '', phone: '', name: '' });
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Contractor Name</Label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="John Doe"
        />
      </div>
      <div>
        <Label>Email Address</Label>
        <Input
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="contractor@example.com"
        />
      </div>
      <div>
        <Label>Phone Number</Label>
        <Input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="+1 (555) 123-4567"
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel} disabled={sending}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={sending || (!formData.email && !formData.phone)}>
          {sending ? 'Sending...' : 'Send Invitation'}
        </Button>
      </DialogFooter>
    </div>
  );
}
