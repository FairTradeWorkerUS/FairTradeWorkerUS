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
  Envelope,
  MapPin,
  Briefcase
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  status: 'active' | 'inactive' | 'vip' | 'at-risk';
  totalSpent: number;
  jobsCompleted: number;
  averageRating: number;
  lastContact: string;
  nextFollowUp: string;
  lifetimeValue: number;
  tags: string[];
  notes: string;
}

interface Interaction {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'project' | 'payment';
  date: string;
  description: string;
  outcome: string;
}

export function CustomerRelationshipManager() {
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
    },
    {
      id: '2',
      name: 'Michael Chen',
      email: 'michael@email.com',
      phone: '(555) 234-5678',
      location: 'Dallas, TX',
      status: 'active',
      totalSpent: 45000,
      jobsCompleted: 2,
      averageRating: 4.7,
      lastContact: '2025-01-15',
      nextFollowUp: '2025-02-01',
      lifetimeValue: 45000,
      tags: ['active', 'satisfied'],
      notes: 'Regular customer. Good communication.',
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
    },
  ]);

  const [interactions] = useState<Interaction[]>([
    {
      id: '1',
      type: 'project',
      date: '2025-01-18',
      description: 'Kitchen Remodel - Completed',
      outcome: 'Project completed successfully. Customer satisfied.',
    },
    {
      id: '2',
      type: 'call',
      date: '2025-01-15',
      description: 'Follow-up call about upcoming project',
      outcome: 'Scheduled new bathroom renovation for March.',
    },
    {
      id: '3',
      type: 'email',
      date: '2025-01-12',
      description: 'Sent project proposal',
      outcome: 'Proposal accepted. Contract signed.',
    },
  ]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'vip':
        return 'bg-purple-500';
      case 'active':
        return 'bg-green-500';
      case 'inactive':
        return 'bg-gray-500';
      case 'at-risk':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const filteredCustomers = customers.filter(customer => {
    return filterStatus === 'all' || customer.status === filterStatus;
  });

  const totalCustomers = customers.length;
  const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const averageLTV = customers.reduce((sum, c) => sum + c.lifetimeValue, 0) / customers.length;
  const vipCustomers = customers.filter(c => c.status === 'vip').length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Customer Relationship Manager</h1>
              </div>
              <p className="text-muted-foreground">
                Manage customer relationships, track interactions, and grow your business
              </p>
            </div>
            <PushableButton size="lg" color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Customers</span>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{totalCustomers}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Revenue</span>
                <CurrencyDollar className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${totalRevenue.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Average LTV</span>
                <TrendUp className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${averageLTV.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">VIP Customers</span>
                <Star className="w-5 h-5 text-purple-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{vipCustomers}</p>
            </Card>
          </div>
        </div>

        {!selectedCustomer ? (
          <div>
            {/* Filters */}
            <Card className="p-4 mb-6">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="at-risk">At Risk</SelectItem>
                </SelectContent>
              </Select>
            </Card>

            {/* Customers List */}
            <div className="space-y-4">
              {filteredCustomers.map((customer) => (
                <Card
                  key={customer.id}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <Avatar className="w-16 h-16">
                        <AvatarFallback>{customer.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-2xl font-bold">{customer.name}</h3>
                          <Badge className={getStatusColor(customer.status)}>
                            {customer.status.toUpperCase()}
                          </Badge>
                          {customer.status === 'vip' && (
                            <Star className="w-5 h-5 text-purple-500 fill-purple-500" />
                          )}
                        </div>
                        <div className="grid md:grid-cols-4 gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-2">
                            <Envelope className="w-4 h-4" />
                            {customer.email}
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {customer.phone}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            {customer.location}
                          </div>
                          <div className="flex items-center gap-2">
                            <CurrencyDollar className="w-4 h-4" />
                            ${customer.totalSpent.toLocaleString()} spent
                          </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm mb-3">
                          <div className="flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {customer.jobsCompleted} jobs
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            {customer.averageRating} rating
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendUp className="w-4 h-4" />
                            LTV: ${customer.lifetimeValue.toLocaleString()}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {customer.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Phone className="w-4 h-4 mr-2" />
                        Call
                      </Button>
                      <Button variant="outline" size="sm">
                        <Envelope className="w-4 h-4 mr-2" />
                        Email
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          /* Customer Detail */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedCustomer(null)}
              className="mb-4"
            >
              ← Back to Customers
            </Button>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="interactions">Interactions</TabsTrigger>
                <TabsTrigger value="projects">Projects</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <Card className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-20 h-20">
                        <AvatarFallback>{selectedCustomer.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h2 className="text-3xl font-bold mb-2">{selectedCustomer.name}</h2>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(selectedCustomer.status)}>
                            {selectedCustomer.status.toUpperCase()}
                          </Badge>
                          {selectedCustomer.status === 'vip' && (
                            <Star className="w-6 h-6 text-purple-500 fill-purple-500" />
                          )}
                        </div>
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
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-6 mb-6">
                    <div>
                      <h3 className="font-bold mb-4">Contact Information</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Envelope className="w-4 h-4" />
                          {selectedCustomer.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          {selectedCustomer.phone}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {selectedCustomer.location}
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold mb-4">Business Metrics</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Spent</span>
                          <span className="font-semibold">${selectedCustomer.totalSpent.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Jobs Completed</span>
                          <span className="font-semibold">{selectedCustomer.jobsCompleted}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Average Rating</span>
                          <span className="font-semibold flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            {selectedCustomer.averageRating}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Lifetime Value</span>
                          <span className="font-semibold">${selectedCustomer.lifetimeValue.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold mb-4">Activity</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Last Contact</span>
                          <p className="font-semibold">
                            {new Date(selectedCustomer.lastContact).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Next Follow-Up</span>
                          <p className="font-semibold">
                            {new Date(selectedCustomer.nextFollowUp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="interactions">
                <Card className="p-6">
                  <h3 className="text-2xl font-bold mb-4">Interaction History</h3>
                  <div className="space-y-4">
                    {interactions.map((interaction) => (
                      <div key={interaction.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{interaction.type}</Badge>
                            <span className="font-semibold">{interaction.description}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {new Date(interaction.date).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{interaction.outcome}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="projects">
                <Card className="p-6">
                  <h3 className="text-2xl font-bold mb-4">Projects</h3>
                  <p className="text-muted-foreground">
                    {selectedCustomer.jobsCompleted} projects completed
                  </p>
                </Card>
              </TabsContent>

              <TabsContent value="notes">
                <Card className="p-6">
                  <h3 className="text-2xl font-bold mb-4">Notes</h3>
                  <p className="text-muted-foreground">{selectedCustomer.notes}</p>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
