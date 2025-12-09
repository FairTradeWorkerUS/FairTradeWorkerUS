// Subcontractor Dashboard - Specialized interface for subcontractors
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/lib/theme/theme-provider';
import { 
  HardHat,
  Briefcase,
  CurrencyDollar,
  Clock,
  CheckCircle,
  MapPin,
  Star,
  Calendar,
  Users,
  TrendUp,
  Phone,
  Envelope,
  Certificate,
  Wrench,
  ArrowRight,
  MagnifyingGlass,
  Buildings,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SkillsManager } from './SkillsManager';
import { SubJobsBrowser } from '@/components/SubJobsBrowser';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import type { User, Job } from '@/lib/types';
import { toast } from 'sonner';

interface SubcontractorDashboardProps {
  user?: User;
  subTab?: string | null;
}

// Sample team opportunities
const sampleTeamOpportunities = [
  {
    id: 'team-1',
    gcName: 'Premier Renovations LLC',
    gcRating: 96,
    projectTitle: 'Kitchen Remodel - Electrical Work',
    location: 'Atlanta, GA',
    payRate: 85,
    duration: '3 days',
    startDate: 'Dec 5, 2024',
    specialty: 'Electrical',
    status: 'open',
  },
  {
    id: 'team-2',
    gcName: 'BuildRight Construction',
    gcRating: 92,
    projectTitle: 'Commercial HVAC Installation',
    location: 'Austin, TX',
    payRate: 95,
    duration: '2 weeks',
    startDate: 'Dec 10, 2024',
    specialty: 'HVAC',
    status: 'open',
  },
  {
    id: 'team-3',
    gcName: 'Home Masters Inc',
    gcRating: 88,
    projectTitle: 'Bathroom Renovation - Plumbing',
    location: 'Denver, CO',
    payRate: 80,
    duration: '5 days',
    startDate: 'Dec 8, 2024',
    specialty: 'Plumbing',
    status: 'pending',
  },
];

// Sample work history
const sampleWorkHistory = [
  {
    id: 'work-1',
    gcName: 'Premier Renovations LLC',
    projectTitle: 'Office Complex Electrical',
    completedDate: 'Nov 15, 2024',
    earnings: 3500,
    rating: 98,
    hoursWorked: 40,
  },
  {
    id: 'work-2',
    gcName: 'BuildRight Construction',
    projectTitle: 'Residential HVAC Install',
    completedDate: 'Nov 1, 2024',
    earnings: 2800,
    rating: 95,
    hoursWorked: 32,
  },
  {
    id: 'work-3',
    gcName: 'Quality Contractors',
    projectTitle: 'Restaurant Plumbing',
    completedDate: 'Oct 20, 2024',
    earnings: 4200,
    rating: 92,
    hoursWorked: 48,
  },
];

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'PR'
];

export function SubcontractorDashboard({ user, subTab }: SubcontractorDashboardProps) {
  const [activeTab, setActiveTab] = useState(subTab || 'dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const profile = user?.contractorProfile;

  if (!user || !profile) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <HardHat className="w-20 h-20 text-muted-foreground mx-auto mb-4" weight="duotone" />
          <h3 className="text-xl font-bold mb-2">Complete Your Subcontractor Profile</h3>
          <p className="text-muted-foreground mb-6">
            Set up your profile to start receiving team opportunities from general contractors.
          </p>
          <Button size="lg">Complete Profile</Button>
        </div>
      </div>
    );
  }

  // Calculate stats
  const totalEarnings = sampleWorkHistory.reduce((acc, w) => acc + w.earnings, 0);
  const totalHours = sampleWorkHistory.reduce((acc, w) => acc + w.hoursWorked, 0);
  const avgRating = sampleWorkHistory.reduce((acc, w) => acc + w.rating, 0) / sampleWorkHistory.length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="w-16 h-16 border-2 border-border shadow-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-2xl font-bold bg-secondary/10 text-secondary">
                    {user.name[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                {profile.verified && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full border-2 border-card flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" weight="fill" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                  <Badge variant="secondary">
                    <HardHat className="w-3 h-3 mr-1" />
                    Subcontractor
                  </Badge>
                </div>
                {(profile as any)?.businessName && (
                  <div className="flex items-center gap-2 mt-1">
                    <Buildings className="w-4 h-4 text-muted-foreground" />
                    <span className="text-lg font-semibold text-foreground">{(profile as any).businessName}</span>
                  </div>
                )}
                <div className="flex items-center gap-4 mt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-accent" weight="fill" />
                    <span className="text-sm font-semibold">{profile.rating}</span>
                    <span className="text-sm text-muted-foreground">/100</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <CheckCircle className="w-4 h-4" />
                    <span>{profile.completedJobs} jobs completed</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="text-right">
              <Badge 
                variant={profile.availability === 'available' ? 'default' : 'secondary'}
                className="mb-2"
              >
                {profile.availability === 'available' ? 'Available for Work' : 'Busy'}
              </Badge>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CurrencyDollar className="w-4 h-4" />
                <span>${profile.hourlyRate}/hr</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Feature Explanation for New Users */}
        {activeTab === 'dashboard' && (
          <div className="mb-6">
            <FeatureExplanation
              title="Welcome to Your Subcontractor Dashboard"
              description="As a specialized subcontractor, connect with general contractors on large projects. Find sub-job opportunities, track your work, and build your reputation."
              features={[
                "Browse available sub-job opportunities from general contractors",
                "Track your earnings and hours worked",
                "Build your rating and reputation",
                "Manage your skills and certifications",
                "View your complete work history"
              ]}
              linkTo="#help"
              linkText="View full subcontractor guide"
              variant="guide"
            />
          </div>
        )}

        {/* Stats Grid - Matching Contractor Dashboard Style */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Briefcase className="w-4 h-4" />
                <span>Available Opportunities</span>
              </div>
              <HelpIcon
                content="Sub-job opportunities from general contractors looking for specialized trades. Apply to work on large projects."
                title="Available Opportunities"
                linkTo="#help"
                variant="tooltip"
                size="sm"
              />
            </div>
            <p className="text-3xl font-bold text-primary font-mono">
              {sampleTeamOpportunities.filter(o => o.status === 'open').length}
            </p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CurrencyDollar className="w-4 h-4" />
                <span>Total Earnings</span>
              </div>
              <HelpIcon
                content="Total earnings from all completed sub-jobs. You keep 100% of what you earn - zero platform fees."
                title="Total Earnings"
                linkTo="#help"
                variant="tooltip"
                size="sm"
              />
            </div>
            <p className="text-3xl font-bold text-accent font-mono">
              ${totalEarnings.toLocaleString()}
            </p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Hours Worked</span>
              </div>
              <HelpIcon
                content="Total billable hours worked across all completed sub-jobs. Track your productivity and time management."
                title="Hours Worked"
                linkTo="#help"
                variant="tooltip"
                size="sm"
              />
            </div>
            <p className="text-3xl font-bold text-foreground font-mono">{totalHours}</p>
          </Card>

          <Card className="p-6" style={{ backgroundColor: 'var(--card)' }}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="w-4 h-4" />
                <span>Avg Rating</span>
              </div>
              <HelpIcon
                content="Average rating from general contractors based on quality, timeliness, and professionalism. Higher ratings get more opportunities."
                title="Average Rating"
                linkTo="#help"
                variant="tooltip"
                size="sm"
              />
            </div>
            <p className="text-3xl font-bold text-secondary font-mono">{avgRating.toFixed(0)}</p>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap gap-2 w-full mb-8 p-2" style={{ backgroundColor: 'var(--card)' }}>
            <TabsTrigger value="dashboard" className="flex-shrink-0">
              Dashboard
              <HelpIcon
                content="Overview of your opportunities, earnings, and performance metrics."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="sub-jobs" className="flex-shrink-0">
              <Briefcase className="w-4 h-4 mr-2" />
              Sub-Jobs
              <HelpIcon
                content="Browse and apply to sub-job opportunities from general contractors on large projects."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="opportunities" className="flex-shrink-0">
              Opportunities
              <HelpIcon
                content="Active opportunities from general contractors looking for specialized trades."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-shrink-0">
              Work History
              <HelpIcon
                content="Complete history of all sub-jobs you've completed, including earnings and ratings."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex-shrink-0">
              Skills & Certs
              <HelpIcon
                content="Manage your skills, certifications, and specialties to match with relevant opportunities."
                variant="tooltip"
                size="sm"
                className="ml-1"
              />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sub-jobs">
            <SubJobsBrowser user={user} onJobSelect={(job) => {
              toast.success(`Selected: ${job.title}`);
              // Could open job details modal here
            }} />
          </TabsContent>

          <TabsContent value="dashboard">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Opportunities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    Latest Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sampleTeamOpportunities.slice(0, 3).map(opp => (
                    <div key={opp.id} className="p-4 border rounded-lg hover:border-primary/50 transition-colors cursor-pointer">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{opp.projectTitle}</h4>
                          <p className="text-sm text-muted-foreground">{opp.gcName}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {opp.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {opp.startDate}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">${opp.payRate}/hr</p>
                          <Badge variant={opp.status === 'open' ? 'default' : 'secondary'}>
                            {opp.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full" onClick={() => setActiveTab('opportunities')}>
                    View All Opportunities
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              {/* Skills Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wrench className="w-5 h-5" />
                    Your Skills
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {profile.skills.slice(0, 5).map((skill, index) => (
                    <div key={skill} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{skill}</span>
                        <span className="text-sm text-muted-foreground">{85 + index * 3}%</span>
                      </div>
                      <Progress value={85 + index * 3} className="h-2" />
                    </div>
                  ))}
                  <Button variant="outline" className="w-full" onClick={() => setActiveTab('skills')}>
                    Manage Skills
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Work */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Recent Completed Work
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {sampleWorkHistory.map(work => (
                      <div key={work.id} className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-1">{work.projectTitle}</h4>
                        <p className="text-sm text-muted-foreground mb-3">{work.gcName}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-500" weight="fill" />
                            <span className="font-medium">{work.rating}</span>
                          </div>
                          <span className="font-bold text-accent">${work.earnings}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">{work.completedDate}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="opportunities">
            {/* Filter Section - Territory Style */}
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>State:</span>
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger className="w-[140px]" style={{
                    backgroundColor: 'var(--card)',
                    border: '1px solid rgba(226, 232, 240, 0.3)'
                  }}>
                    <SelectValue placeholder="All States" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All States</SelectItem>
                    {US_STATES.map(state => {
                      const stateCount = sampleTeamOpportunities.filter(opp => {
                        const oppState = opp.location.split(',').pop()?.trim();
                        return oppState === state;
                      }).length;
                      return (
                        <SelectItem key={state} value={state}>
                          {state} ({stateCount})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>Status:</span>
                <div className="flex gap-2">
                  <PushableButton
                    onClick={() => setSelectedStatus('all')}
                    color={selectedStatus === 'all' ? '#008bf8' : '#f3f4f6'}
                    textColor={selectedStatus === 'all' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                    size="sm"
                    className="button-interactive"
                  >
                    All
                  </PushableButton>
                  <PushableButton
                    onClick={() => setSelectedStatus('open')}
                    color={selectedStatus === 'open' ? '#008bf8' : '#f3f4f6'}
                    textColor={selectedStatus === 'open' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                    size="sm"
                    className="button-interactive"
                  >
                    Open
                  </PushableButton>
                  <PushableButton
                    onClick={() => setSelectedStatus('pending')}
                    color={selectedStatus === 'pending' ? '#008bf8' : '#f3f4f6'}
                    textColor={selectedStatus === 'pending' ? '#ffffff' : (isDark ? '#ffffff' : '#000000')}
                    size="sm"
                    className="button-interactive"
                  >
                    Pending
                  </PushableButton>
                </div>
              </div>

              <div className="flex-1">
                <div className="relative max-w-md">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search opportunities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    style={{ backgroundColor: 'var(--card)' }}
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              {sampleTeamOpportunities
                .filter(opp => {
                  // State filter
                  if (selectedState !== 'all') {
                    const oppState = opp.location.split(',').pop()?.trim();
                    if (oppState !== selectedState) return false;
                  }
                  
                  // Status filter
                  if (selectedStatus !== 'all' && opp.status !== selectedStatus) return false;
                  
                  // Search filter
                  return opp.projectTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    opp.gcName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    opp.location.toLowerCase().includes(searchTerm.toLowerCase());
                })
                .map((opp, index) => (
                <motion.div
                  key={opp.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-6 hover:border-primary/50 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold">{opp.projectTitle}</h3>
                          <Badge>{opp.specialty}</Badge>
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="font-medium">{opp.gcName}</span>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 text-amber-500" weight="fill" />
                            <span>{opp.gcRating}/100</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {opp.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Starts: {opp.startDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            Duration: {opp.duration}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">${opp.payRate}/hr</p>
                        <Button 
                          className="mt-2"
                          onClick={() => toast.success(`Applied to ${opp.projectTitle}`)}
                        >
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-4">
              {sampleWorkHistory.map((work, index) => (
                <motion.div
                  key={work.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-1">{work.projectTitle}</h3>
                        <p className="text-muted-foreground mb-3">Worked with: {work.gcName}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Completed: {work.completedDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {work.hoursWorked} hours
                          </span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-amber-500" weight="fill" />
                            <span className="font-medium text-foreground">{work.rating}/100</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Earned</p>
                        <p className="text-2xl font-bold text-accent">${work.earnings.toLocaleString()}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="skills">
            <SkillsManager user={user} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
