import { useState, useMemo, useEffect } from 'react';
import {
  Folder,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  WarningCircle,
  Plus,
  Pencil,
  Trash,
  FileText,
  Image,
  ChatCircle,
  CurrencyDollar,
  Target,
  TrendUp,
  SlidersHorizontal,
  Link,
  Clock as ClockIcon,
  Bell
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';
import { toast } from 'sonner';

interface Project {
  id: string;
  name: string;
  client: string;
  status: 'planning' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number;
  team: string[];
  tasks: Task[];
  notes: string;
  category: string;
}

interface Task {
  id: string;
  title: string;
  assignee: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  dependencies?: string[]; // Task IDs this task depends on
  estimatedHours?: number;
  actualHours?: number;
  startDate?: string;
  milestone?: boolean;
}

export function ProjectManager() {
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: 'Kitchen Remodel - Johnson Residence',
      client: 'Sarah Johnson',
      status: 'in-progress',
      priority: 'high',
      startDate: '2025-01-10',
      endDate: '2025-02-15',
      budget: 45000,
      spent: 28000,
      progress: 62,
      team: ['John Martinez', 'Mike Chen'],
      tasks: [
        { id: '1', title: 'Demolition', assignee: 'John Martinez', status: 'done', dueDate: '2025-01-12', priority: 'high', estimatedHours: 16, actualHours: 14, milestone: true },
        { id: '2', title: 'Electrical Work', assignee: 'Mike Chen', status: 'in-progress', dueDate: '2025-01-20', priority: 'high', dependencies: ['1'], estimatedHours: 24, actualHours: 18, startDate: '2025-01-13', milestone: true },
        { id: '3', title: 'Plumbing', assignee: 'John Martinez', status: 'todo', dueDate: '2025-01-22', priority: 'medium', dependencies: ['1'], estimatedHours: 20, startDate: '2025-01-21' },
      ],
      notes: 'Client requested premium finishes. Ensure all materials are approved before installation.',
      category: 'Kitchen Remodel',
    },
    {
      id: '2',
      name: 'Roof Replacement - Wilson Home',
      client: 'David Wilson',
      status: 'planning',
      priority: 'medium',
      startDate: '2025-01-25',
      endDate: '2025-01-28',
      budget: 12000,
      spent: 0,
      progress: 15,
      team: ['Sarah Johnson'],
      tasks: [
        { id: '1', title: 'Material Order', assignee: 'Sarah Johnson', status: 'in-progress', dueDate: '2025-01-20', priority: 'high', estimatedHours: 4, milestone: true },
        { id: '2', title: 'Permit Application', assignee: 'Sarah Johnson', status: 'todo', dueDate: '2025-01-22', priority: 'high', dependencies: ['1'], estimatedHours: 6 },
      ],
      notes: 'Waiting for HOA approval. Expected by Jan 22.',
      category: 'Roofing',
    },
  ]);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showNewProject, setShowNewProject] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'budget' | 'progress' | 'date'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDependencies, setShowDependencies] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [timeTracking, setTimeTracking] = useState<Record<string, number>>({});
  const [resourceAllocation, setResourceAllocation] = useState<Record<string, number>>({});
  const [milestoneNotifications, setMilestoneNotifications] = useState<any[]>([]);

  const filteredProjects = useMemo(() => {
    let filtered = projects.filter(project => {
      const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
      const matchesPriority = filterPriority === 'all' || project.priority === filterPriority;
      const matchesSearch = !searchQuery || 
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesPriority && matchesSearch;
    });

    // Sort projects
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'budget':
          comparison = a.budget - b.budget;
          break;
        case 'progress':
          comparison = a.progress - b.progress;
          break;
        case 'date':
          comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [projects, filterStatus, filterPriority, searchQuery, sortBy, sortOrder]);

  // Calculate critical path
  const calculateCriticalPath = (tasks: Task[]): Task[] => {
    const taskMap = new Map(tasks.map(t => [t.id, t]));
    const inDegree = new Map<string, number>();
    
    tasks.forEach(task => {
      inDegree.set(task.id, task.dependencies?.length || 0);
    });

    const queue: Task[] = tasks.filter(t => !t.dependencies || t.dependencies.length === 0);
    const criticalPath: Task[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      criticalPath.push(current);

      tasks.forEach(task => {
        if (task.dependencies?.includes(current.id)) {
          const count = (inDegree.get(task.id) || 0) - 1;
          inDegree.set(task.id, count);
          if (count === 0) {
            queue.push(task);
          }
        }
      });
    }

    return criticalPath;
  };

  // Track time for a task
  const trackTime = (taskId: string, hours: number) => {
    setTimeTracking(prev => ({ ...prev, [taskId]: (prev[taskId] || 0) + hours }));
    toast.success(`Tracked ${hours} hours`);
  };

  // Get milestone notifications
  useEffect(() => {
    if (selectedProject) {
      const upcomingMilestones = selectedProject.tasks
        .filter(t => t.milestone && t.status !== 'done')
        .map(t => ({
          taskId: t.id,
          title: t.title,
          dueDate: t.dueDate,
          project: selectedProject.name,
        }));
      setMilestoneNotifications(upcomingMilestones);
    }
  }, [selectedProject]);

  // Export projects to CSV
  const exportToCSV = () => {
    try {
      const headers = ['Name', 'Client', 'Status', 'Priority', 'Budget', 'Spent', 'Progress', 'Start Date', 'End Date'];
      const rows = filteredProjects.map(p => [
        p.name,
        p.client,
        p.status,
        p.priority,
        p.budget.toString(),
        p.spent.toString(),
        p.progress.toString(),
        p.startDate,
        p.endDate
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `projects-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Projects exported successfully');
    } catch (err) {
      setError('Failed to export projects');
      console.error('Export error:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'on-hold':
        return 'bg-yellow-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-500';
      case 'high':
        return 'bg-orange-500';
      case 'medium':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const activeProjects = projects.filter(p => p.status === 'in-progress').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Project Manager"
              description="Manage all your projects, tasks, budgets, and team collaboration in one place. Track progress, assign tasks, and stay organized."
              features={[
                "Create and manage multiple projects",
                "Assign tasks to team members",
                "Track project budgets and spending",
                "Monitor progress and milestones",
                "Collaborate with your team"
              ]}
              linkTo="#help"
              linkText="Learn about project management"
              variant="guide"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Folder className="w-10 h-10 text-primary" weight="duotone" />
                <div className="flex items-center gap-2">
                  <h1 className="text-4xl font-bold">Project Manager</h1>
                  <HelpIcon
                    content="Manage all your projects, tasks, budgets, and team collaboration. Track progress, assign work, and stay organized."
                    title="Project Manager"
                    linkTo="#help"
                    variant="tooltip"
                    size="md"
                  />
                </div>
              </div>
              <p className="text-muted-foreground">
                Manage all your projects, tasks, and team collaboration in one place
              </p>
            </div>
            <PushableButton
              onClick={() => setShowNewProject(true)}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </PushableButton>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Budget</span>
                <HelpIcon
                  content="Combined budget for all your projects. Track total allocated funds across all active and planned projects."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CurrencyDollar className="w-5 h-5 text-primary" />
                <p className="text-2xl font-bold">${totalBudget.toLocaleString()}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Spent</span>
                <HelpIcon
                  content="Total amount spent across all projects. Compare with budget to track financial performance."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <TrendUp className="w-5 h-5 text-orange-500" />
                <p className="text-2xl font-bold">${totalSpent.toLocaleString()}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Active Projects</span>
                <HelpIcon
                  content="Number of projects currently in progress. Track your active workload and capacity."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Folder className="w-5 h-5 text-blue-500" />
                <p className="text-2xl font-bold">{activeProjects}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Completed</span>
                <HelpIcon
                  content="Number of successfully completed projects. Track your completion rate and success metrics."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <p className="text-2xl font-bold">{completedProjects}</p>
              </div>
            </Card>
          </div>
        </div>

        {!selectedProject ? (
          <div>
            {/* Filters and Search */}
            <Card className="p-4 mb-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
                <div className="lg:col-span-2">
                  <Label>Search Projects</Label>
                  <Input
                    placeholder="Search by name, client, or category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Status</Label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="planning">Planning</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="on-hold">On Hold</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select value={filterPriority} onValueChange={setFilterPriority}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Sort By</Label>
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Date</SelectItem>
                      <SelectItem value="name">Name</SelectItem>
                      <SelectItem value="budget">Budget</SelectItem>
                      <SelectItem value="progress">Progress</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant={sortOrder === 'asc' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  >
                    {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={exportToCSV}>
                  <FileText className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
              {error && (
                <div className="mt-2 p-2 bg-destructive/10 text-destructive text-sm rounded">
                  {error}
                </div>
              )}
            </Card>

            {/* Projects Grid */}
            {filteredProjects.length === 0 ? (
              <Card className="p-12 text-center">
                <Folder className="w-16 h-16 text-muted-foreground mx-auto mb-4" weight="duotone" />
                <h3 className="text-xl font-bold mb-2">No Projects Found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? 'No projects match your search. Try adjusting your filters.' : 'Create your first project to get started.'}
                </p>
                {searchQuery && (
                  <Button variant="outline" onClick={() => {
                    setSearchQuery('');
                    setFilterStatus('all');
                    setFilterPriority('all');
                  }}>
                    Clear Filters
                  </Button>
                )}
                {!searchQuery && (
                  <PushableButton onClick={() => setShowNewProject(true)} size="lg" color="#008bf8">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Project
                  </PushableButton>
                )}
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                <Card
                  key={project.id}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedProject(project)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2">{project.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{project.client}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                      <Badge className={getPriorityColor(project.priority)}>
                        {project.priority}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-semibold">{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Budget</span>
                        <p className="font-semibold">${project.budget.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Spent</span>
                        <p className="font-semibold">${project.spent.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{project.team.length} team members</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-4 h-4" />
                      <span>{project.tasks.filter(t => t.status === 'done').length}/{project.tasks.length} tasks</span>
                    </div>
                  </div>

                  <PushableButton size="sm" color="#008bf8" className="w-full">
                    View Details
                  </PushableButton>
                </Card>
              ))}
              </div>
            )}
          </div>
        ) : (
          /* Project Detail View */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedProject(null)}
              className="mb-4"
            >
              ← Back to Projects
            </Button>

            <Card className="p-6 mb-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">{selectedProject.name}</h2>
                  <p className="text-muted-foreground mb-4">{selectedProject.client}</p>
                  <div className="flex items-center gap-4">
                    <Badge className={getStatusColor(selectedProject.status)}>
                      {selectedProject.status}
                    </Badge>
                    <Badge className={getPriorityColor(selectedProject.priority)}>
                      {selectedProject.priority}
                    </Badge>
                    <Badge variant="outline">{selectedProject.category}</Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div>
                  <span className="text-sm text-muted-foreground">Budget</span>
                  <p className="text-2xl font-bold">${selectedProject.budget.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Spent</span>
                  <p className="text-2xl font-bold">${selectedProject.spent.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Remaining</span>
                  <p className="text-2xl font-bold text-green-600">
                    ${(selectedProject.budget - selectedProject.spent).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">Overall Progress</span>
                  <span className="font-bold">{selectedProject.progress}%</span>
                </div>
                <Progress value={selectedProject.progress} className="h-3" />
              </div>
            </Card>

            <Tabs defaultValue="tasks" className="space-y-6">
              <TabsList>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                <TabsTrigger value="team">Team</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="files">Files</TabsTrigger>
              </TabsList>

              <TabsContent value="tasks">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Tasks</h3>
                    <Button size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Task
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {selectedProject.tasks.map((task) => (
                      <div key={task.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <input
                                type="checkbox"
                                checked={task.status === 'done'}
                                className="w-4 h-4"
                              />
                              <span className="font-semibold">{task.title}</span>
                              <Badge variant="outline" className="text-xs">
                                {task.priority}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span>{task.assignee}</span>
                              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <Badge className={getStatusColor(task.status)}>
                            {task.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="team">
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Team Members</h3>
                  <div className="space-y-3">
                    {selectedProject.team.map((member) => (
                      <div key={member} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="font-semibold">{member}</span>
                        <Button variant="outline" size="sm">
                          <ChatCircle className="w-4 h-4 mr-2" />
                          Message
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="notes">
                <Card className="p-6">
                  <h3 className="text-xl font-bold mb-4">Project Notes</h3>
                  <Textarea
                    value={selectedProject.notes}
                    rows={10}
                    className="mb-4"
                  />
                  <PushableButton size="lg" color="#008bf8">
                    Save Notes
                  </PushableButton>
                </Card>
              </TabsContent>

              <TabsContent value="files">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold">Project Files</h3>
                    <Button
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.multiple = true;
                        input.onchange = async (e) => {
                          const files = Array.from((e.target as HTMLInputElement).files || []);
                          if (files.length > 0) {
                            toast.success(`${files.length} file${files.length !== 1 ? 's' : ''} ready to upload`);
                            // TODO: Implement actual file upload to storage
                          }
                        };
                        input.click();
                      }}
                    >
                      <Image className="w-4 h-4 mr-2" />
                      Upload Files
                    </Button>
                  </div>
                  <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No files uploaded yet</p>
                    <p className="text-xs text-muted-foreground">Upload photos, documents, contracts, and more</p>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* New Project Dialog */}
        <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
          <DialogContent className="max-w-[98vw] w-[98vw] max-h-[98vh] h-[98vh] overflow-hidden flex flex-col p-8">
            <DialogHeader className="flex-shrink-0 pb-4">
              <DialogTitle className="text-2xl">
                Add New Project
              </DialogTitle>
              <DialogDescription className="text-base">
                Create a new project with complete details. Track budget, timeline, team, and tasks all in one place.
              </DialogDescription>
            </DialogHeader>
            <ProjectForm
              onSave={async (projectData) => {
                try {
                  const newProject: Project = {
                    id: `project-${Date.now()}`,
                    ...projectData,
                    spent: 0,
                    progress: 0,
                    tasks: [],
                    team: projectData.team || [],
                  } as Project;
                  setProjects([...projects, newProject]);
                  setShowNewProject(false);
                  toast.success('Project created successfully');
                } catch (error) {
                  toast.error('Failed to create project');
                  console.error(error);
                }
              }}
              onCancel={() => setShowNewProject(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Project Form Component
function ProjectForm({ onSave, onCancel }: { onSave: (data: Partial<Project>) => Promise<void>; onCancel: () => void }) {
  const [activeTab, setActiveTab] = useState<'basic' | 'timeline' | 'budget' | 'team' | 'notes'>('basic');
  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    client: '',
    status: 'planning',
    priority: 'medium',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    budget: 0,
    category: '',
    notes: '',
    team: [],
  });
  const [teamMember, setTeamMember] = useState('');

  const addTeamMember = () => {
    if (teamMember.trim() && !formData.team?.includes(teamMember.trim())) {
      setFormData({
        ...formData,
        team: [...(formData.team || []), teamMember.trim()],
      });
      setTeamMember('');
    }
  };

  const removeTeamMember = (member: string) => {
    setFormData({
      ...formData,
      team: formData.team?.filter(m => m !== member) || [],
    });
  };

  return (
    <div className="space-y-6 py-6 max-h-[calc(98vh-200px)] overflow-y-auto px-4">
      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
        <TabsList className="grid w-full grid-cols-5 h-12">
          <TabsTrigger value="basic" className="text-base">Basic Info</TabsTrigger>
          <TabsTrigger value="timeline" className="text-base">Timeline</TabsTrigger>
          <TabsTrigger value="budget" className="text-base">Budget</TabsTrigger>
          <TabsTrigger value="team" className="text-base">Team</TabsTrigger>
          <TabsTrigger value="notes" className="text-base">Notes</TabsTrigger>
        </TabsList>

        {/* Basic Information Tab */}
        <TabsContent value="basic" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Project Information</Label>
            </div>
            <div className="md:col-span-2">
              <Label>Project Name *</Label>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Kitchen Remodel - Johnson Residence"
                className="h-11"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={formData.category || ''}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Kitchen Remodel"
                className="h-11"
              />
            </div>
            <div className="md:col-span-2">
              <Label>Client Name *</Label>
              <Input
                value={formData.client || ''}
                onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                placeholder="Sarah Johnson"
                className="h-11"
              />
            </div>
            <div>
              <Label>Status</Label>
              <Select value={formData.status || 'planning'} onValueChange={(v) => setFormData({ ...formData, status: v as Project['status'] })}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="on-hold">On Hold</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={formData.priority || 'medium'} onValueChange={(v) => setFormData({ ...formData, priority: v as Project['priority'] })}>
                <SelectTrigger className="h-11">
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
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Project Timeline</Label>
            </div>
            <div>
              <Label>Start Date *</Label>
              <Input
                type="date"
                value={formData.startDate || ''}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="h-11"
              />
            </div>
            <div>
              <Label>End Date *</Label>
              <Input
                type="date"
                value={formData.endDate || ''}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="h-11"
              />
            </div>
            <div className="md:col-span-2">
              <Label className="text-sm text-muted-foreground">
                {formData.startDate && formData.endDate && (
                  <>
                    Duration: {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
                  </>
                )}
              </Label>
            </div>
          </div>
        </TabsContent>

        {/* Budget Tab */}
        <TabsContent value="budget" className="space-y-6 mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="md:col-span-2 lg:col-span-3">
              <Label className="text-lg font-semibold">Budget Information</Label>
            </div>
            <div className="md:col-span-2">
              <Label>Total Budget *</Label>
              <Input
                type="number"
                value={formData.budget || ''}
                onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) || 0 })}
                placeholder="45000"
                className="h-11"
              />
              <p className="text-sm text-muted-foreground mt-1">
                {formData.budget ? `$${formData.budget.toLocaleString()}` : 'Enter project budget'}
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team" className="space-y-6 mt-6">
          <div className="space-y-6">
            <div>
              <Label className="text-lg font-semibold mb-2 block">Team Members</Label>
              <p className="text-sm text-muted-foreground mb-4">
                Add team members who will be working on this project
              </p>
              <div className="flex gap-2 mb-4">
                <Input
                  value={teamMember}
                  onChange={(e) => setTeamMember(e.target.value)}
                  placeholder="Enter team member name"
                  className="h-11"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTeamMember();
                    }
                  }}
                />
                <Button onClick={addTeamMember} className="h-11">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
              {formData.team && formData.team.length > 0 && (
                <div className="space-y-2">
                  {formData.team.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{member}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTeamMember(member)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes" className="space-y-6 mt-6">
          <div className="space-y-6">
            <div>
              <Label className="text-lg font-semibold mb-2 block">Project Notes</Label>
              <Textarea
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add important notes about this project. Include client preferences, special requirements, deadlines, and any other relevant information..."
                rows={8}
                className="resize-none"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter className="flex-shrink-0 pt-6 border-t">
        <Button variant="outline" onClick={onCancel} className="h-11 px-6">
          Cancel
        </Button>
        <Button
          onClick={() => onSave(formData)}
          disabled={!formData.name || !formData.client || !formData.startDate || !formData.endDate}
          className="h-11 px-6"
        >
          Create Project
        </Button>
      </DialogFooter>
    </div>
  );
}
