import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserPlus,
  ChatCircle,
  MapPin,
  Star,
  CheckCircle,
  Building,
  Handshake,
  TrendUp,
  Medal,
  ShareNetwork,
  MagnifyingGlass,
  SlidersHorizontal,
  X,
  Clock
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

interface NetworkConnection {
  id: string;
  name: string;
  company: string;
  role: 'contractor' | 'subcontractor' | 'operator';
  location: string;
  specialties: string[];
  rating: number;
  completedJobs: number;
  mutualConnections: number;
  status: 'connected' | 'pending' | 'not-connected';
  verified: boolean;
  bio: string;
  joinedDate: string;
}

interface Referral {
  id: string;
  contractorName: string;
  referredTo: string;
  status: 'pending' | 'accepted' | 'completed';
  reward: number;
  date: string;
}

export function ContractorNetwork() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterLocation, setFilterLocation] = useState('all');
  const [selectedConnection, setSelectedConnection] = useState<NetworkConnection | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const connections: NetworkConnection[] = [
    {
      id: '1',
      name: 'John Martinez',
      company: 'ABC Construction',
      role: 'contractor',
      location: 'Austin, TX',
      specialties: ['Roofing', 'Siding', 'General Contracting'],
      rating: 4.9,
      completedJobs: 234,
      mutualConnections: 12,
      status: 'connected',
      verified: true,
      bio: 'Experienced contractor with 15+ years in the industry. Specializing in residential and commercial projects.',
      joinedDate: '2024-06-15',
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      company: 'Premium Builders',
      role: 'contractor',
      location: 'Dallas, TX',
      specialties: ['Kitchen Remodel', 'Bathroom Renovation'],
      rating: 4.8,
      completedJobs: 156,
      mutualConnections: 8,
      status: 'connected',
      verified: true,
      bio: 'Luxury home renovation specialist. Transforming homes with attention to detail and quality craftsmanship.',
      joinedDate: '2024-07-20',
    },
    {
      id: '3',
      name: 'Mike Chen',
      company: 'Electrical Experts',
      role: 'subcontractor',
      location: 'Houston, TX',
      specialties: ['Electrical', 'Smart Home Installation'],
      rating: 4.9,
      completedJobs: 189,
      mutualConnections: 5,
      status: 'pending',
      verified: true,
      bio: 'Licensed electrician with expertise in modern smart home systems and energy-efficient solutions.',
      joinedDate: '2024-08-10',
    },
    {
      id: '4',
      name: 'David Wilson',
      company: 'Texas Territory Network',
      role: 'operator',
      location: 'San Antonio, TX',
      specialties: ['Network Building', 'Territory Management'],
      rating: 5.0,
      completedJobs: 0,
      mutualConnections: 25,
      status: 'connected',
      verified: true,
      bio: 'First 300 territory operator building a network of quality contractors across Texas.',
      joinedDate: '2024-05-01',
    },
  ];

  const referrals: Referral[] = [
    {
      id: '1',
      contractorName: 'John Martinez',
      referredTo: 'New Contractor',
      status: 'accepted',
      reward: 50,
      date: '2025-01-10',
    },
    {
      id: '2',
      contractorName: 'Sarah Johnson',
      referredTo: 'Another Contractor',
      status: 'pending',
      reward: 0,
      date: '2025-01-12',
    },
  ];

  const filteredConnections = connections.filter(conn => {
    const matchesSearch = conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         conn.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         conn.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesRole = filterRole === 'all' || conn.role === filterRole;
    const matchesLocation = filterLocation === 'all' || conn.location.includes(filterLocation);
    return matchesSearch && matchesRole && matchesLocation;
  });

  const connectedCount = connections.filter(c => c.status === 'connected').length;
  const pendingCount = connections.filter(c => c.status === 'pending').length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Contractor Network</h1>
              </div>
              <p className="text-muted-foreground">
                Connect with other contractors, subcontractors, and operators. Build your professional network.
              </p>
            </div>
            <PushableButton
              onClick={() => setShowInviteModal(true)}
              size="lg"
              color="#008bf8"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Invite Contractor
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Connections</span>
                <Users className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{connectedCount}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Pending</span>
                <Clock className="w-5 h-5 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{pendingCount}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Referrals</span>
                <ShareNetwork className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">{referrals.length}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Rewards Earned</span>
                <Medal className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">${referrals.filter(r => r.status === 'accepted').reduce((sum, r) => sum + r.reward, 0)}</p>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="connections" className="space-y-6">
          <TabsList>
            <TabsTrigger value="connections">Connections</TabsTrigger>
            <TabsTrigger value="referrals">Referrals</TabsTrigger>
            <TabsTrigger value="discover">Discover</TabsTrigger>
          </TabsList>

          {/* Connections Tab */}
          <TabsContent value="connections">
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Filters */}
              <div className="lg:col-span-1">
                <Card className="p-4">
                  <h3 className="font-bold mb-4">Filters</h3>
                  <div className="space-y-4">
                    <div>
                      <Label>Role</Label>
                      <Select value={filterRole} onValueChange={setFilterRole}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Roles</SelectItem>
                          <SelectItem value="contractor">Contractors</SelectItem>
                          <SelectItem value="subcontractor">Subcontractors</SelectItem>
                          <SelectItem value="operator">Operators</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Location</Label>
                      <Select value={filterLocation} onValueChange={setFilterLocation}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Locations</SelectItem>
                          <SelectItem value="Austin">Austin, TX</SelectItem>
                          <SelectItem value="Dallas">Dallas, TX</SelectItem>
                          <SelectItem value="Houston">Houston, TX</SelectItem>
                          <SelectItem value="San Antonio">San Antonio, TX</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Connections List */}
              <div className="lg:col-span-3">
                <div className="relative mb-6">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search connections..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="space-y-4">
                  {filteredConnections.map((connection) => (
                    <Card
                      key={connection.id}
                      className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => setSelectedConnection(connection)}
                    >
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarFallback>{connection.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-xl font-bold">{connection.name}</h3>
                            {connection.verified && (
                              <CheckCircle className="w-5 h-5 text-green-500" />
                            )}
                            <Badge variant="outline">{connection.role}</Badge>
                            {connection.status === 'connected' && (
                              <Badge className="bg-green-500">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Connected
                              </Badge>
                            )}
                            {connection.status === 'pending' && (
                              <Badge className="bg-yellow-500">
                                Pending
                              </Badge>
                            )}
                          </div>
                          <p className="text-muted-foreground mb-2">{connection.company}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {connection.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              {connection.rating}
                            </span>
                            <span className="flex items-center gap-1">
                              <Building className="w-4 h-4" />
                              {connection.completedJobs} jobs
                            </span>
                            {connection.mutualConnections > 0 && (
                              <span className="flex items-center gap-1">
                                <Users className="w-4 h-4" />
                                {connection.mutualConnections} mutual
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {connection.specialties.map((specialty) => (
                              <Badge key={specialty} variant="outline" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            {connection.status === 'connected' && (
                              <Button variant="outline" size="sm">
                                <ChatCircle className="w-4 h-4 mr-2" />
                                Message
                              </Button>
                            )}
                            {connection.status === 'not-connected' && (
                              <Button size="sm">
                                <UserPlus className="w-4 h-4 mr-2" />
                                Connect
                              </Button>
                            )}
                            <Button variant="outline" size="sm">
                              <ShareNetwork className="w-4 h-4 mr-2" />
                              Refer
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Your Referrals</h2>
                <PushableButton size="lg" color="#008bf8">
                  <ShareNetwork className="w-4 h-4 mr-2" />
                  Get Referral Link
                </PushableButton>
              </div>
              <div className="space-y-4">
                {referrals.map((referral) => (
                  <div key={referral.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Referred: {referral.referredTo}</p>
                        <p className="text-sm text-muted-foreground">
                          By: {referral.contractorName} • {new Date(referral.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={
                            referral.status === 'accepted'
                              ? 'bg-green-500'
                              : referral.status === 'pending'
                              ? 'bg-yellow-500'
                              : 'bg-gray-500'
                          }
                        >
                          {referral.status}
                        </Badge>
                        {referral.reward > 0 && (
                          <p className="text-lg font-bold text-green-600 mt-2">
                            ${referral.reward}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Discover Tab */}
          <TabsContent value="discover">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6 text-center">
                <TrendUp className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">Top Performers</h3>
                <p className="text-muted-foreground mb-4">
                  Connect with the highest-rated contractors in your area
                </p>
                <PushableButton size="sm" color="#008bf8">
                  Explore
                </PushableButton>
              </Card>
              <Card className="p-6 text-center">
                <Handshake className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">Mutual Connections</h3>
                <p className="text-muted-foreground mb-4">
                  Find contractors connected to your network
                </p>
                <PushableButton size="sm" color="#008bf8">
                  Explore
                </PushableButton>
              </Card>
              <Card className="p-6 text-center">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">Nearby Contractors</h3>
                <p className="text-muted-foreground mb-4">
                  Discover contractors in your local area
                </p>
                <PushableButton size="sm" color="#008bf8">
                  Explore
                </PushableButton>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Connection Detail Modal */}
        {selectedConnection && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-background rounded-lg max-w-2xl w-full p-6"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-20 h-20">
                    <AvatarFallback>{selectedConnection.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-2xl font-bold">{selectedConnection.name}</h2>
                    <p className="text-muted-foreground">{selectedConnection.company}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedConnection(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4">
                <p className="text-muted-foreground">{selectedConnection.bio}</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-muted-foreground">Location</span>
                    <p className="font-semibold">{selectedConnection.location}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Rating</span>
                    <p className="font-semibold flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      {selectedConnection.rating}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <PushableButton size="lg" color="#008bf8" className="flex-1">
                    <ChatCircle className="w-4 h-4 mr-2" />
                    Send Message
                  </PushableButton>
                  <PushableButton size="lg" color="#f3f4f6" className="border">
                    <ShareNetwork className="w-4 h-4 mr-2" />
                    Refer
                  </PushableButton>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Invite Contractor Modal */}
        <Dialog open={showInviteModal} onOpenChange={setShowInviteModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">Invite Contractor to Network</DialogTitle>
              <DialogDescription>
                Send an invitation to a contractor to join your network. They'll receive an email or SMS with your invitation.
              </DialogDescription>
            </DialogHeader>
            <InviteContractorForm
              onInvite={async (inviteData) => {
                try {
                  // Simulate sending invitation
                  await new Promise(resolve => setTimeout(resolve, 1500));
                  toast.success(`Invitation sent to ${inviteData.email || inviteData.phone || 'contractor'}!`);
                  setShowInviteModal(false);
                } catch (error) {
                  toast.error('Failed to send invitation');
                  console.error(error);
                }
              }}
              onCancel={() => setShowInviteModal(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Invite Contractor Form Component
function InviteContractorForm({ 
  onInvite, 
  onCancel 
}: { 
  onInvite: (data: { email?: string; phone?: string; name?: string; message?: string }) => Promise<void>; 
  onCancel: () => void;
}) {
  const [inviteMethod, setInviteMethod] = useState<'email' | 'phone' | 'both'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleInvite = async () => {
    if ((inviteMethod === 'email' || inviteMethod === 'both') && !email.trim()) {
      toast.error('Email is required');
      return;
    }
    if ((inviteMethod === 'phone' || inviteMethod === 'both') && !phone.trim()) {
      toast.error('Phone is required');
      return;
    }
    if (!name.trim()) {
      toast.error('Contractor name is required');
      return;
    }

    setSending(true);
    try {
      await onInvite({
        email: inviteMethod === 'email' || inviteMethod === 'both' ? email : undefined,
        phone: inviteMethod === 'phone' || inviteMethod === 'both' ? phone : undefined,
        name,
        message,
      });
      // Reset form
      setEmail('');
      setPhone('');
      setName('');
      setCompany('');
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 py-4">
      <div>
        <Label>Invite Method *</Label>
        <Select value={inviteMethod} onValueChange={(value) => setInviteMethod(value as any)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="phone">Phone (SMS)</SelectItem>
            <SelectItem value="both">Both Email & Phone</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Contractor Name *</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
          />
        </div>
        <div>
          <Label>Company (Optional)</Label>
          <Input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="ABC Construction"
          />
        </div>
      </div>

      {(inviteMethod === 'email' || inviteMethod === 'both') && (
        <div>
          <Label>Email Address *</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="contractor@example.com"
          />
        </div>
      )}

      {(inviteMethod === 'phone' || inviteMethod === 'both') && (
        <div>
          <Label>Phone Number *</Label>
          <Input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(555) 123-4567"
          />
        </div>
      )}

      <div>
        <Label>Personal Message (Optional)</Label>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Add a personal message to your invitation. Tell them why you'd like to connect..."
          rows={4}
        />
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onCancel} disabled={sending}>Cancel</Button>
        <Button onClick={handleInvite} disabled={sending}>
          {sending ? (
            <>
              <Clock className="w-4 h-4 mr-2 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4 mr-2" />
              Send Invitation
            </>
          )}
        </Button>
      </DialogFooter>
    </div>
  );
}
