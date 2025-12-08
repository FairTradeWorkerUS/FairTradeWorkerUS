import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  UserCircle,
  Plus,
  Funnel,
  CheckCircle,
  Clock,
  Star,
  MapPin,
  CurrencyDollar,
  Phone,
  Envelope,
  Calendar,
  SlidersHorizontal,
  MagnifyingGlass,
  TrendUp,
  Target,
  Medal
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { StandardPageHeader } from './StandardPageHeader';
import { toast } from 'sonner';

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  serviceType: string;
  budget: number;
  timeline: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  source: string;
  score: number;
  notes: string;
  lastContact: string;
  nextFollowUp: string;
  assignedTo?: string;
}

export function LeadManagement() {
  const [leads, setLeads] = useState<Lead[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@email.com',
      phone: '(555) 123-4567',
      location: 'Austin, TX',
      serviceType: 'Kitchen Remodel',
      budget: 45000,
      timeline: '2-3 months',
      status: 'qualified',
      source: 'Website',
      score: 85,
      notes: 'Interested in full kitchen renovation. Budget approved.',
      lastContact: '2025-01-18',
      nextFollowUp: '2025-01-22',
      assignedTo: 'John Martinez',
    },
    {
      id: '2',
      name: 'Michael Chen',
      email: 'michael@email.com',
      phone: '(555) 234-5678',
      location: 'Dallas, TX',
      serviceType: 'Roof Replacement',
      budget: 12000,
      timeline: '1 month',
      status: 'proposal',
      source: 'Referral',
      score: 92,
      notes: 'Urgent roof replacement needed. Insurance claim approved.',
      lastContact: '2025-01-19',
      nextFollowUp: '2025-01-21',
      assignedTo: 'Sarah Johnson',
    },
    {
      id: '3',
      name: 'David Wilson',
      email: 'david@email.com',
      phone: '(555) 345-6789',
      location: 'Houston, TX',
      serviceType: 'Bathroom Renovation',
      budget: 28000,
      timeline: '6-8 weeks',
      status: 'contacted',
      source: 'Social Media',
      score: 68,
      notes: 'Initial contact made. Waiting for design preferences.',
      lastContact: '2025-01-17',
      nextFollowUp: '2025-01-20',
    },
  ]);

  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-500';
      case 'contacted':
        return 'bg-yellow-500';
      case 'qualified':
        return 'bg-green-500';
      case 'proposal':
        return 'bg-purple-500';
      case 'won':
        return 'bg-emerald-500';
      case 'lost':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         lead.serviceType.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus;
    const matchesSource = filterSource === 'all' || lead.source === filterSource;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.status === 'won').length;
  const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0;
  const totalValue = leads.filter(l => l.status === 'won').reduce((sum, l) => sum + l.budget, 0);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <StandardPageHeader
            title="Lead Management"
            description="Track, qualify, and convert leads into customers"
            icon={<UserCircle className="w-8 h-8 text-primary" weight="duotone" />}
          >
            <PushableButton size="lg" color="#008bf8">
              <Plus className="w-4 h-4 mr-2" />
              Add Lead
            </PushableButton>
          </StandardPageHeader>
        </div>

        {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Leads</span>
                <UserCircle className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{totalLeads}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Won Leads</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{wonLeads}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Conversion Rate</span>
                <TrendUp className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{conversionRate.toFixed(1)}%</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Value</span>
                <CurrencyDollar className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${totalValue.toLocaleString()}</p>
            </Card>
          </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="w-48">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="contacted">Contacted</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="proposal">Proposal</SelectItem>
                  <SelectItem value="won">Won</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-48">
              <Select value={filterSource} onValueChange={setFilterSource}>
                <SelectTrigger>
                  <SelectValue placeholder="Source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="Website">Website</SelectItem>
                  <SelectItem value="Referral">Referral</SelectItem>
                  <SelectItem value="Social Media">Social Media</SelectItem>
                  <SelectItem value="Advertisement">Advertisement</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {!selectedLead ? (
          /* Leads List */
          <div className="space-y-4">
            {filteredLeads.map((lead) => (
              <Card
                key={lead.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedLead(lead)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback>{lead.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold">{lead.name}</h3>
                        <Badge className={getStatusColor(lead.status)}>
                          {lead.status}
                        </Badge>
                        <Badge variant="outline">{lead.source}</Badge>
                        <div className={`flex items-center gap-1 ${getScoreColor(lead.score)}`}>
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-semibold">{lead.score}</span>
                        </div>
                      </div>
                      <div className="grid md:grid-cols-4 gap-4 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-2">
                          <Envelope className="w-4 h-4" />
                          {lead.email}
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          {lead.phone}
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          {lead.location}
                        </div>
                        <div className="flex items-center gap-2">
                          <CurrencyDollar className="w-4 h-4" />
                          ${lead.budget.toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-semibold">{lead.serviceType}</span>
                        <span className="text-muted-foreground">Timeline: {lead.timeline}</span>
                        {lead.assignedTo && (
                          <span className="text-muted-foreground">Assigned to: {lead.assignedTo}</span>
                        )}
                        <span className="text-muted-foreground">
                          Next follow-up: {new Date(lead.nextFollowUp).toLocaleDateString()}
                        </span>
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
        ) : (
          /* Lead Detail */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedLead(null)}
              className="mb-4"
            >
              ← Back to Leads
            </Button>

            <Card className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback>{selectedLead.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-3xl font-bold mb-2">{selectedLead.name}</h2>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(selectedLead.status)}>
                        {selectedLead.status}
                      </Badge>
                      <Badge variant="outline">{selectedLead.source}</Badge>
                      <div className={`flex items-center gap-1 ${getScoreColor(selectedLead.score)}`}>
                        <Star className="w-5 h-5 fill-current" />
                        <span className="font-bold text-lg">Lead Score: {selectedLead.score}</span>
                      </div>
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

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-bold mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    <div>
                      <Label>Email</Label>
                      <p className="text-muted-foreground">{selectedLead.email}</p>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <p className="text-muted-foreground">{selectedLead.phone}</p>
                    </div>
                    <div>
                      <Label>Location</Label>
                      <p className="text-muted-foreground">{selectedLead.location}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold mb-4">Project Details</h3>
                  <div className="space-y-3">
                    <div>
                      <Label>Service Type</Label>
                      <p className="text-muted-foreground">{selectedLead.serviceType}</p>
                    </div>
                    <div>
                      <Label>Budget</Label>
                      <p className="text-muted-foreground font-semibold">${selectedLead.budget.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label>Timeline</Label>
                      <p className="text-muted-foreground">{selectedLead.timeline}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-bold mb-4">Notes</h3>
                <p className="text-muted-foreground">{selectedLead.notes}</p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label>Last Contact</Label>
                  <p className="text-muted-foreground">
                    {new Date(selectedLead.lastContact).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label>Next Follow-Up</Label>
                  <p className="text-muted-foreground">
                    {new Date(selectedLead.nextFollowUp).toLocaleDateString()}
                  </p>
                </div>
                {selectedLead.assignedTo && (
                  <div>
                    <Label>Assigned To</Label>
                    <p className="text-muted-foreground">{selectedLead.assignedTo}</p>
                  </div>
                )}
              </div>

              {/* CRM-Forged C01: Mark as Won with Saga */}
              <div className="mt-6 flex gap-4">
                {selectedLead.status !== 'won' && (
                  <Button
                    onClick={async () => {
                      try {
                        // Call saga endpoint instead of direct status update
                        const response = await fetch('/api/sagas/lead-won', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            leadId: selectedLead.id,
                            userId: 'current-user-id', // TODO: Get from auth context
                            amount: selectedLead.budget,
                            taxVersion: '2025-01-01',
                          }),
                        });

                        const result = await response.json();
                        
                        if (result.success) {
                          // Update local state optimistically
                          setLeads(leads.map(l => 
                            l.id === selectedLead.id ? { ...l, status: 'won' } : l
                          ));
                          toast.success('Lead marked as won! Invoice and loyalty points credited.');
                        } else {
                          toast.error(`Failed: ${result.error}`);
                        }
                      } catch (error) {
                        toast.error('Failed to mark lead as won');
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Won
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => setSelectedLead({ ...selectedLead, status: 'lost' })}
                  disabled={selectedLead.status === 'won'}
                >
                  Mark as Lost
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
