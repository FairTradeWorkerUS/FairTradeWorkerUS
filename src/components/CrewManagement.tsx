import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  UserPlus,
  X,
  CheckCircle,
  Clock,
  CurrencyDollar,
  MapPin,
  WarningCircle,
  FileText,
  Camera,
  VideoCamera,
  ChartBar,
  ListChecks,
  TrendUp,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { dataStore } from '@/lib/store';
import type { Job, User } from '@/lib/types';
import { toast } from 'sonner';

interface CrewManagementProps {
  user: User;
  parentJob: Job;
}

interface CrewMember {
  id: string;
  userId: string;
  name: string;
  avatar?: string;
  role: string;
  specialty: string;
  hourlyRate: number;
  hoursWorked: number;
  status: 'active' | 'completed' | 'pending';
  assignedTasks: string[];
  completedTasks: string[];
  notes?: string;
}

interface WorkAnalysis {
  totalBudget: number;
  spent: number;
  remaining: number;
  completionPercentage: number;
  hoursLogged: number;
  hoursEstimated: number;
  tasksCompleted: number;
  tasksTotal: number;
  missingItems: string[];
  requiredItems: string[];
}

export function CrewManagement({ user, parentJob }: CrewManagementProps) {
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>([]);
  const [workAnalysis, setWorkAnalysis] = useState<WorkAnalysis | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CrewMember | null>(null);
  const [activeTab, setActiveTab] = useState<'crew' | 'analysis' | 'tasks'>('crew');
  const [isDark, setIsDark] = useState(false);

  const [newMemberForm, setNewMemberForm] = useState({
    userId: '',
    role: '',
    specialty: '',
    hourlyRate: '',
    assignedTasks: '',
  });

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    loadCrewData();
  }, [parentJob.id]);

  const loadCrewData = async () => {
    try {
      // Load sub-jobs for this parent job
      const allJobs = await dataStore.getJobs();
      const subJobs = allJobs.filter(j => j.parentJobId === parentJob.id);
      
      // Calculate work analysis
      const totalBudget = parentJob.estimatedCost?.max || 0;
      const subJobBudgets = subJobs.reduce((sum, job) => sum + (job.estimatedCost?.max || 0), 0);
      const spent = subJobBudgets * 0.3; // Simulate 30% spent
      const remaining = totalBudget - spent;
      
      const totalHours = subJobs.reduce((sum, job) => sum + (job.laborHours || 0), 0);
      const hoursLogged = totalHours * 0.4; // Simulate 40% logged
      
      // Get all tasks from sub-jobs
      const allTasks: string[] = [];
      const completedTasks: string[] = [];
      subJobs.forEach(job => {
        if (job.milestones) {
          job.milestones.forEach(m => {
            allTasks.push(m.title);
            if (m.status === 'completed') {
              completedTasks.push(m.title);
            }
          });
        }
      });

      // Determine missing items
      const requiredItems = [
        'Final inspection passed',
        'All photos submitted',
        'Cleanup complete',
        'Homeowner sign-off',
        'Material receipts submitted',
      ];
      const missingItems = requiredItems.filter(item => 
        !completedTasks.some(task => task.toLowerCase().includes(item.toLowerCase()))
      );

      setWorkAnalysis({
        totalBudget,
        spent,
        remaining,
        completionPercentage: (completedTasks.length / (allTasks.length || 1)) * 100,
        hoursLogged,
        hoursEstimated: totalHours,
        tasksCompleted: completedTasks.length,
        tasksTotal: allTasks.length,
        missingItems,
        requiredItems,
      });

      // Load crew members (would come from database in production)
      // For now, simulate from sub-jobs
      const members: CrewMember[] = [];
      const memberPromises = subJobs.map(async (job, index) => {
        if (job.contractorId) {
          const contractor = await dataStore.getUserById(job.contractorId);
          if (contractor) {
            return {
              id: `crew-${index}`,
              userId: contractor.id,
              name: contractor.name,
              avatar: contractor.avatar,
              role: 'Subcontractor',
              specialty: job.title.split('-')[0].trim() || 'General',
              hourlyRate: contractor.contractorProfile?.hourlyRate || 75,
              hoursWorked: (job.laborHours || 0) * 0.4,
              status: job.status === 'completed' ? 'completed' : job.status === 'in_progress' ? 'active' : 'pending',
              assignedTasks: job.milestones?.map(m => m.title) || [],
              completedTasks: job.milestones?.filter(m => m.status === 'completed').map(m => m.title) || [],
            } as CrewMember;
          }
        }
        return null;
      });
      const resolvedMembers = await Promise.all(memberPromises);
      setCrewMembers(resolvedMembers.filter((m): m is CrewMember => m !== null));
    } catch (error) {
      console.error('Failed to load crew data:', error);
    }
  };

  const handleAddMember = async () => {
    if (!newMemberForm.userId) {
      toast.error('Please select a crew member');
      return;
    }

    try {
      const memberUser = await dataStore.getUserById(newMemberForm.userId);
      if (!memberUser) {
        toast.error('User not found');
        return;
      }

      const newMember: CrewMember = {
        id: `crew-${Date.now()}`,
        userId: memberUser.id,
        name: memberUser.name,
        avatar: memberUser.avatar,
        role: newMemberForm.role || 'Subcontractor',
        specialty: newMemberForm.specialty || 'General',
        hourlyRate: parseFloat(newMemberForm.hourlyRate) || memberUser.contractorProfile?.hourlyRate || 75,
        hoursWorked: 0,
        status: 'active',
        assignedTasks: newMemberForm.assignedTasks.split(',').map(t => t.trim()).filter(Boolean),
        completedTasks: [],
      };

      setCrewMembers([...crewMembers, newMember]);
      toast.success(`${newMember.name} added to crew`);
      setShowAddMember(false);
      setNewMemberForm({
        userId: '',
        role: '',
        specialty: '',
        hourlyRate: '',
        assignedTasks: '',
      });
    } catch (error) {
      console.error('Failed to add crew member:', error);
      toast.error('Failed to add crew member');
    }
  };

  const handleCompleteTask = (memberId: string, task: string) => {
    setCrewMembers(prev => prev.map(member => {
      if (member.id === memberId) {
        const completed = new Set(member.completedTasks);
        if (completed.has(task)) {
          completed.delete(task);
        } else {
          completed.add(task);
        }
        return { ...member, completedTasks: Array.from(completed) };
      }
      return member;
    }));
    toast.success('Task status updated');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">Crew Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage your crew and track progress for: {parentJob.title}
          </p>
        </div>
        <PushableButton
          onClick={() => setShowAddMember(!showAddMember)}
          color="#008bf8"
          size="md"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add Crew Member
        </PushableButton>
      </div>

      {/* Add Member Form */}
      <AnimatePresence>
        {showAddMember && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Add Crew Member</span>
                  <Button variant="ghost" size="icon" onClick={() => setShowAddMember(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Select Subcontractor</Label>
                  <Select value={newMemberForm.userId} onValueChange={(v) => setNewMemberForm({ ...newMemberForm, userId: v })}>
                    <SelectTrigger style={{ backgroundColor: 'var(--background)' }}>
                      <SelectValue placeholder="Choose a subcontractor" />
                    </SelectTrigger>
                    <SelectContent>
                      {/* Would load from available subcontractors */}
                      <SelectItem value="sub-1">John Doe - Electrician</SelectItem>
                      <SelectItem value="sub-2">Jane Smith - Plumber</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Role</Label>
                    <Input
                      value={newMemberForm.role}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, role: e.target.value })}
                      placeholder="e.g., Lead Electrician"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                  <div>
                    <Label>Specialty</Label>
                    <Input
                      value={newMemberForm.specialty}
                      onChange={(e) => setNewMemberForm({ ...newMemberForm, specialty: e.target.value })}
                      placeholder="e.g., Electrical"
                      style={{ backgroundColor: 'var(--background)' }}
                    />
                  </div>
                </div>
                <div>
                  <Label>Hourly Rate ($)</Label>
                  <Input
                    type="number"
                    value={newMemberForm.hourlyRate}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, hourlyRate: e.target.value })}
                    placeholder="75"
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>
                <div>
                  <Label>Assigned Tasks (comma-separated)</Label>
                  <Textarea
                    value={newMemberForm.assignedTasks}
                    onChange={(e) => setNewMemberForm({ ...newMemberForm, assignedTasks: e.target.value })}
                    placeholder="Task 1, Task 2, Task 3"
                    rows={3}
                    style={{ backgroundColor: 'var(--background)' }}
                  />
                </div>
                <PushableButton onClick={handleAddMember} color="#008bf8" size="md" className="w-full">
                  Add to Crew
                </PushableButton>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="grid w-full max-w-3xl grid-cols-3 mb-6" style={{ backgroundColor: 'var(--card)' }}>
          <TabsTrigger value="crew">
            <Users className="w-4 h-4 mr-2" />
            Crew ({crewMembers.length})
          </TabsTrigger>
          <TabsTrigger value="analysis">
            <ChartBar className="w-4 h-4 mr-2" />
            Work Analysis
          </TabsTrigger>
          <TabsTrigger value="tasks">
            <ListChecks className="w-4 h-4 mr-2" />
            Tasks & Progress
          </TabsTrigger>
        </TabsList>

        {/* Crew Tab */}
        <TabsContent value="crew" className="space-y-4">
          {crewMembers.length === 0 ? (
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="p-12 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Crew Members Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add crew members to start managing your team
                </p>
                <PushableButton onClick={() => setShowAddMember(true)} color="#008bf8">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add First Crew Member
                </PushableButton>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {crewMembers.map((member) => (
                <Card key={member.id} style={{ backgroundColor: 'var(--card)' }}>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={member.avatar} alt={member.name} />
                          <AvatarFallback>{member.name[0]?.toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-bold">{member.name}</h4>
                          <p className="text-sm text-muted-foreground">{member.role}</p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {member.specialty}
                          </Badge>
                        </div>
                      </div>
                      <Badge
                        variant={member.status === 'active' ? 'default' : member.status === 'completed' ? 'secondary' : 'outline'}
                      >
                        {member.status}
                      </Badge>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Hourly Rate</span>
                        <span className="font-semibold">${member.hourlyRate}/hr</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Hours Worked</span>
                        <span className="font-semibold">{member.hoursWorked.toFixed(1)}h</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Total Cost</span>
                        <span className="font-semibold">{formatCurrency(member.hourlyRate * member.hoursWorked)}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="text-muted-foreground">Tasks Progress</span>
                        <span className="font-semibold">
                          {member.completedTasks.length} / {member.assignedTasks.length}
                        </span>
                      </div>
                      <Progress 
                        value={(member.completedTasks.length / (member.assignedTasks.length || 1)) * 100} 
                        className="h-2"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Work Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          {workAnalysis && (
            <>
              {/* Budget Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <CurrencyDollar className="w-4 h-4" />
                      <span>Total Budget</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(workAnalysis.totalBudget)}</p>
                  </CardContent>
                </Card>
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <TrendUp className="w-4 h-4" />
                      <span>Spent</span>
                    </div>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(workAnalysis.spent)}</p>
                  </CardContent>
                </Card>
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Clock className="w-4 h-4" />
                      <span>Remaining</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(workAnalysis.remaining)}</p>
                  </CardContent>
                </Card>
              </div>

              {/* Progress Metrics */}
              <Card style={{ backgroundColor: 'var(--card)' }}>
                <CardHeader>
                  <CardTitle>Progress Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Overall Completion</span>
                      <span className="text-sm font-bold">{workAnalysis.completionPercentage.toFixed(0)}%</span>
                    </div>
                    <Progress value={workAnalysis.completionPercentage} className="h-3" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Hours Logged</p>
                      <p className="text-xl font-bold">{workAnalysis.hoursLogged.toFixed(1)}h</p>
                      <p className="text-xs text-muted-foreground">of {workAnalysis.hoursEstimated}h estimated</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Tasks Completed</p>
                      <p className="text-xl font-bold">{workAnalysis.tasksCompleted}</p>
                      <p className="text-xs text-muted-foreground">of {workAnalysis.tasksTotal} total</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Missing Items */}
              {workAnalysis.missingItems.length > 0 && (
                <Card style={{ backgroundColor: 'var(--card)' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <WarningCircle className="w-5 h-5 text-yellow-500" />
                      Missing Items
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {workAnalysis.missingItems.map((item, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 rounded bg-yellow-50 dark:bg-yellow-950/20">
                          <WarningCircle className="w-4 h-4 text-yellow-600" />
                          <span className="text-sm">{item}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Tasks & Progress Tab */}
        <TabsContent value="tasks" className="space-y-4">
          {crewMembers.length === 0 ? (
            <Card style={{ backgroundColor: 'var(--card)' }}>
              <CardContent className="p-12 text-center">
                <ListChecks className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Tasks Assigned</h3>
                <p className="text-muted-foreground">
                  Add crew members to see their assigned tasks
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {crewMembers.map((member) => (
                <Card key={member.id} style={{ backgroundColor: 'var(--card)' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={member.avatar} alt={member.name} />
                        <AvatarFallback>{member.name[0]?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span>{member.name}</span>
                      <Badge variant="outline" className="ml-auto">
                        {member.completedTasks.length} / {member.assignedTasks.length} Complete
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {member.assignedTasks.map((task, index) => {
                        const isCompleted = member.completedTasks.includes(task);
                        return (
                          <div
                            key={index}
                            className={`flex items-center gap-3 p-3 rounded transition-colors ${
                              isCompleted 
                                ? 'bg-green-50 dark:bg-green-950/20' 
                                : 'bg-muted'
                            }`}
                          >
                            <button
                              onClick={() => handleCompleteTask(member.id, task)}
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                                isCompleted
                                  ? 'bg-green-500 border-green-500'
                                  : 'border-muted-foreground/30'
                              }`}
                            >
                              {isCompleted && <CheckCircle className="w-4 h-4 text-white" weight="fill" />}
                            </button>
                            <span className={`flex-1 text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                              {task}
                            </span>
                            {isCompleted && (
                              <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                                Complete
                              </Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

