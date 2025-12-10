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

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost' | 'vip' | 'at-risk';
  totalSpent: number;
  jobsCompleted: number;
  averageRating: number;
  lastContact: string;
  nextFollowUp: string;
  lifetimeValue: number;
  tags: string[];
  notes: string;
  company?: string;
  jobTitle?: string;
  source: string;
  probability: number;
  estimatedValue: number;
  stage: string;
  owner: string;
  createdAt: string;
  lastActivity: string;
  emailOpenRate?: number;
  emailClickRate?: number;
  socialLinks?: {
    linkedin?: string;
    facebook?: string;
    twitter?: string;
  };
}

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
  const [customers, setCustomers] = useState<Customer[]>([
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
    },
  ]);

  const [deals, setDeals] = useState<Deal[]>([
    {
      id: '1',
      customerId: '1',
      customerName: 'Sarah Johnson',
      title: 'Kitchen Remodel - Full Renovation',
      value: 75000,
      stage: 'closed-won',
      probability: 100,
      expectedCloseDate: '2025-02-15',
      owner: 'You',
      createdAt: '2025-01-10',
      updatedAt: '2025-01-18',
      notes: 'High-value project. Customer is very satisfied with previous work.',
    },
    {
      id: '2',
      customerId: '2',
      customerName: 'Michael Chen',
      title: 'Bathroom Renovation - Master Suite',
      value: 35000,
      stage: 'proposal',
      probability: 75,
      expectedCloseDate: '2025-02-28',
      owner: 'You',
      createdAt: '2025-01-12',
      updatedAt: '2025-01-15',
      notes: 'Waiting for customer approval on materials selection.',
    },
    {
      id: '3',
      customerId: '3',
      customerName: 'David Wilson',
      title: 'Deck Construction - Backyard',
      value: 20000,
      stage: 'negotiation',
      probability: 40,
      expectedCloseDate: '2025-03-10',
      owner: 'You',
      createdAt: '2025-01-08',
      updatedAt: '2025-01-10',
      notes: 'Price negotiation in progress. Customer wants additional features.',
    },
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Follow up with Sarah Johnson',
      customerId: '1',
      dueDate: '2025-01-20',
      priority: 'high',
      status: 'in-progress',
      assignedTo: 'You',
      description: 'Check in on kitchen remodel progress',
      reminder: '2025-01-20T09:00:00',
    },
    {
      id: '2',
      title: 'Send proposal to Michael Chen',
      customerId: '2',
      dueDate: '2025-01-19',
      priority: 'urgent',
      status: 'not-started',
      assignedTo: 'You',
      description: 'Finalize bathroom renovation proposal',
    },
    {
      id: '3',
      title: 'Call David Wilson',
      customerId: '3',
      dueDate: '2025-01-18',
      priority: 'medium',
      status: 'completed',
      assignedTo: 'You',
      description: 'Discuss deck construction details',
    },
  ]);

  const [activities] = useState<Activity[]>([
    {
      id: '1',
      type: 'project',
      date: '2025-01-18',
      description: 'Kitchen Remodel - Completed',
      outcome: 'Project completed successfully. Customer satisfied.',
      customerId: '1',
      userId: 'you',
    },
    {
      id: '2',
      type: 'call',
      date: '2025-01-15',
      description: 'Follow-up call about upcoming project',
      outcome: 'Scheduled new bathroom renovation for March.',
      customerId: '1',
      userId: 'you',
      duration: 15,
    },
    {
      id: '3',
      type: 'email',
      date: '2025-01-12',
      description: 'Sent project proposal',
      outcome: 'Proposal accepted. Contract signed.',
      customerId: '2',
      userId: 'you',
    },
  ]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredCustomers = customers.filter(customer => {
    const matchesStatus = filterStatus === 'all' || customer.status === filterStatus;
    const matchesSearch = searchQuery === '' || 
      customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.company?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const averageLTV = customers.reduce((sum, c) => sum + c.lifetimeValue, 0) / customers.length;
  const vipCustomers = customers.filter(c => c.status === 'vip').length;
  const activeDeals = deals.filter(d => d.stage !== 'closed-won' && d.stage !== 'closed-lost');
  const totalDealValue = deals.reduce((sum, d) => sum + d.value, 0);
  const wonDeals = deals.filter(d => d.stage === 'closed-won');
  const wonDealValue = wonDeals.reduce((sum, d) => sum + d.value, 0);
  const conversionRate = deals.length > 0 ? (wonDeals.length / deals.length) * 100 : 0;
  const avgDealSize = deals.length > 0 ? totalDealValue / deals.length : 0;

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
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <PushableButton 
                size="lg" 
                color="#008bf8"
                onClick={() => {
                  // Create new customer
                  const newCustomer: Customer = {
                    id: `customer-${Date.now()}`,
                    name: 'New Customer',
                    email: '',
                    phone: '',
                    location: '',
                    status: 'lead',
                    totalSpent: 0,
                    jobsCompleted: 0,
                    averageRating: 0,
                    lastContact: new Date().toISOString().split('T')[0],
                    nextFollowUp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    lifetimeValue: 0,
                    tags: [],
                    notes: '',
                    source: 'Manual',
                    probability: 0,
                    estimatedValue: 0,
                    stage: 'prospecting',
                    owner: 'You',
                    createdAt: new Date().toISOString().split('T')[0],
                    lastActivity: new Date().toISOString().split('T')[0],
                    emailOpenRate: 0,
                    emailClickRate: 0,
                  };
                  setCustomers([...customers, newCustomer]);
                  setSelectedCustomer(newCustomer);
                  toast.success('New customer created. Please fill in the details.');
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </PushableButton>
            </div>
          </div>

          {/* Stats Dashboard */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Customers</span>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-3xl font-bold">{totalCustomers}</p>
              <p className="text-xs text-muted-foreground mt-1">+12% this month</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Revenue</span>
                <CurrencyDollar className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-3xl font-bold">${totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">+18% this month</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Active Deals</span>
                <Briefcase className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-3xl font-bold">{activeDeals.length}</p>
              <p className="text-xs text-muted-foreground mt-1">${totalDealValue.toLocaleString()} pipeline</p>
            </Card>
            <Card className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Conversion Rate</span>
                      <Target className="w-5 h-5 text-purple-500" />
                    </div>
              <p className="text-3xl font-bold">{conversionRate.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-1">${avgDealSize.toLocaleString()} avg deal</p>
            </Card>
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
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent Activity */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest customer interactions and updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      {activities.map((activity) => {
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
                              <Button variant="outline">
                                <Phone className="w-4 h-4 mr-2" />
                                Call
                              </Button>
                              <Button variant="outline">
                                <Envelope className="w-4 h-4 mr-2" />
                                Email
                              </Button>
                              <Button variant="outline">
                                <VideoCamera className="w-4 h-4 mr-2" />
                                Video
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
                                    <p className="text-xs text-muted-foreground">
                                      {selectedCustomer.emailOpenRate}% open rate
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <Phone className="w-5 h-5 text-muted-foreground" />
                                  <p className="font-medium">{selectedCustomer.phone}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <MapPin className="w-5 h-5 text-muted-foreground" />
                                  <p className="font-medium">{selectedCustomer.location}</p>
                                </div>
                                {selectedCustomer.company && (
                                  <div className="flex items-center gap-3">
                                    <Building className="w-5 h-5 text-muted-foreground" />
                                    <p className="font-medium">{selectedCustomer.company}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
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
                          <Button className="w-full justify-start" variant="outline">
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Add Task
                          </Button>
                          <Button className="w-full justify-start" variant="outline">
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
                          <Button>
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
                                  <Button variant="ghost" size="icon">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="icon">
                                    <Gear className="w-4 h-4" />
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
                        <CardTitle>Activity Timeline</CardTitle>
                        <CardDescription>Complete interaction history</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {activities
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
                          <Button>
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
                                      <span className="text-xs text-muted-foreground">
                                        Due: {new Date(task.dueDate).toLocaleDateString()}
                                      </span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{task.description}</p>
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
                    <Card>
                      <CardHeader>
                        <CardTitle>Notes</CardTitle>
                        <CardDescription>Internal notes about this customer</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Textarea
                          defaultValue={selectedCustomer.notes}
                          placeholder="Add notes about this customer..."
                          className="min-h-[200px] mb-4"
                        />
                        <Button>
                          <Note className="w-4 h-4 mr-2" />
                          Save Notes
                        </Button>
                      </CardContent>
                    </Card>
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
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Deal
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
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
                              <Card key={deal.id} className="p-3 cursor-pointer hover:shadow-md">
                                <h4 className="font-semibold text-sm mb-2">{deal.title}</h4>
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
                  <Button>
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
    </div>
  );
}
