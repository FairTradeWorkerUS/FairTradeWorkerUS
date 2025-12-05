import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Play,
  Pause,
  Stop,
  Plus,
  Calendar,
  Briefcase,
  CurrencyDollar,
  TrendUp,
  FileText,
  Download,
  SlidersHorizontal
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpIcon } from './HelpIcon';
import { FeatureExplanation } from './FeatureExplanation';

interface TimeEntry {
  id: string;
  project: string;
  task: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in seconds
  hourlyRate: number;
  notes: string;
  billable: boolean;
}

export function TimeTracker() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedTask, setSelectedTask] = useState('');
  const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([
    {
      id: '1',
      project: 'Kitchen Remodel - Johnson',
      task: 'Demolition',
      startTime: new Date('2025-01-15T08:00:00'),
      endTime: new Date('2025-01-15T12:30:00'),
      duration: 16200, // 4.5 hours
      hourlyRate: 75,
      notes: 'Removed old cabinets and fixtures',
      billable: true,
    },
    {
      id: '2',
      project: 'Kitchen Remodel - Johnson',
      task: 'Electrical Work',
      startTime: new Date('2025-01-15T13:00:00'),
      endTime: new Date('2025-01-15T17:00:00'),
      duration: 14400, // 4 hours
      hourlyRate: 85,
      notes: 'Wiring for new appliances',
      billable: true,
    },
  ]);

  const projects = [
    'Kitchen Remodel - Johnson',
    'Roof Replacement - Wilson',
    'Bathroom Renovation - Smith',
  ];

  const tasks = [
    'Demolition',
    'Electrical Work',
    'Plumbing',
    'Carpentry',
    'Painting',
    'Cleanup',
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!selectedProject || !selectedTask) {
      return;
    }
    setIsRunning(true);
    setCurrentTime(0);
    setCurrentEntry({
      id: Date.now().toString(),
      project: selectedProject,
      task: selectedTask,
      startTime: new Date(),
      duration: 0,
      hourlyRate: 75,
      notes: '',
      billable: true,
    });
  };

  const handleStop = () => {
    setIsRunning(false);
    if (currentEntry) {
      const entry: TimeEntry = {
        ...currentEntry,
        endTime: new Date(),
        duration: currentTime,
      };
      setTimeEntries([...timeEntries, entry]);
      setCurrentEntry(null);
      setCurrentTime(0);
    }
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const totalHours = timeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 3600;
  const totalBillable = timeEntries
    .filter(e => e.billable)
    .reduce((sum, entry) => sum + entry.duration, 0) / 3600;
  const totalEarnings = timeEntries
    .filter(e => e.billable)
    .reduce((sum, entry) => sum + (entry.duration / 3600) * entry.hourlyRate, 0);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-4">
            <FeatureExplanation
              title="Time Tracker"
              description="Track your work hours accurately for billing and project management. Record billable time, track earnings, and manage your schedule."
              features={[
                "Start/stop timer for accurate time tracking",
                "Track billable vs non-billable hours",
                "Calculate earnings based on hourly rates",
                "Organize time by project and task",
                "Export time logs for invoicing"
              ]}
              linkTo="#help"
              linkText="Learn about time tracking"
              variant="tip"
              defaultOpen={false}
            />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-10 h-10 text-primary" weight="duotone" />
            <div className="flex items-center gap-2">
              <div>
                <h1 className="text-4xl font-bold">Time Tracker</h1>
                <p className="text-muted-foreground">
                  Track your work hours and billable time accurately
                </p>
              </div>
              <HelpIcon
                content="Track your work hours for accurate billing. Start/stop timer, categorize by project and task, and calculate billable earnings."
                title="Time Tracker"
                linkTo="#help"
                variant="tooltip"
                size="md"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Hours</span>
                <HelpIcon
                  content="Total hours tracked across all projects and tasks, including both billable and non-billable time."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Clock className="w-5 h-5 text-primary" />
                <p className="text-2xl font-bold">{totalHours.toFixed(1)}h</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Billable Hours</span>
                <HelpIcon
                  content="Hours that can be billed to clients. Only billable time entries are included in earnings calculations."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <Briefcase className="w-5 h-5 text-green-500" />
                <p className="text-2xl font-bold">{totalBillable.toFixed(1)}h</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Total Earnings</span>
                <HelpIcon
                  content="Total earnings calculated from billable hours multiplied by hourly rates. This is what you can invoice clients."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <CurrencyDollar className="w-5 h-5 text-green-500" />
                <p className="text-2xl font-bold">${totalEarnings.toFixed(2)}</p>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Today's Hours</span>
                <HelpIcon
                  content="Total hours tracked today across all projects. Monitor your daily productivity and work patterns."
                  variant="tooltip"
                  size="sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <TrendUp className="w-5 h-5 text-blue-500" />
                <p className="text-2xl font-bold">
                  {(timeEntries
                    .filter(e => {
                      const today = new Date();
                      return e.startTime.toDateString() === today.toDateString();
                    })
                    .reduce((sum, e) => sum + e.duration, 0) / 3600).toFixed(1)}h
                </p>
              </div>
            </Card>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timer */}
          <div className="lg:col-span-1">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Active Timer</h2>
              {currentEntry ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-6xl font-bold mb-2">
                      {formatTime(currentTime)}
                    </div>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p><strong>Project:</strong> {currentEntry.project}</p>
                      <p><strong>Task:</strong> {currentEntry.task}</p>
                      <p><strong>Started:</strong> {currentEntry.startTime.toLocaleTimeString()}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {isRunning ? (
                      <PushableButton
                        onClick={handlePause}
                        size="lg"
                        color="#f3f4f6"
                        className="flex-1 border"
                      >
                        <Pause className="w-4 h-4 mr-2" />
                        Pause
                      </PushableButton>
                    ) : (
                      <PushableButton
                        onClick={() => setIsRunning(true)}
                        size="lg"
                        color="#008bf8"
                        className="flex-1"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Resume
                      </PushableButton>
                    )}
                    <PushableButton
                      onClick={handleStop}
                      size="lg"
                      color="#f3f4f6"
                      className="flex-1 border"
                    >
                      <Stop className="w-4 h-4 mr-2" />
                      Stop
                    </PushableButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="project">Project</Label>
                    <Select value={selectedProject} onValueChange={setSelectedProject}>
                      <SelectTrigger id="project">
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                      <SelectContent>
                        {projects.map(project => (
                          <SelectItem key={project} value={project}>{project}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="task">Task</Label>
                    <Select value={selectedTask} onValueChange={setSelectedTask}>
                      <SelectTrigger id="task">
                        <SelectValue placeholder="Select task" />
                      </SelectTrigger>
                      <SelectContent>
                        {tasks.map(task => (
                          <SelectItem key={task} value={task}>{task}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <PushableButton
                    onClick={handleStart}
                    size="lg"
                    color="#008bf8"
                    className="w-full"
                    disabled={!selectedProject || !selectedTask}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Start Timer
                  </PushableButton>
                </div>
              )}
            </Card>
          </div>

          {/* Time Entries */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Time Entries</h2>
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>

              <Tabs defaultValue="today" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="today">Today</TabsTrigger>
                  <TabsTrigger value="week">This Week</TabsTrigger>
                  <TabsTrigger value="month">This Month</TabsTrigger>
                  <TabsTrigger value="all">All Time</TabsTrigger>
                </TabsList>

                <TabsContent value="today">
                  <div className="space-y-3">
                    {timeEntries
                      .filter(e => {
                        const today = new Date();
                        return e.startTime.toDateString() === today.toDateString();
                      })
                      .map((entry) => (
                        <div key={entry.id} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="font-semibold">{entry.project}</h3>
                              <p className="text-sm text-muted-foreground">{entry.task}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">{formatTime(entry.duration)}</p>
                              {entry.billable && (
                                <p className="text-sm text-green-600">
                                  ${((entry.duration / 3600) * entry.hourlyRate).toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              {entry.startTime.toLocaleTimeString()} - {entry.endTime?.toLocaleTimeString()}
                            </span>
                            {entry.billable && (
                              <Badge className="bg-green-500">Billable</Badge>
                            )}
                          </div>
                          {entry.notes && (
                            <p className="text-sm text-muted-foreground mt-2">{entry.notes}</p>
                          )}
                        </div>
                      ))}
                  </div>
                </TabsContent>

                <TabsContent value="week">
                  <div className="space-y-3">
                    {timeEntries.map((entry) => (
                      <div key={entry.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{entry.project}</h3>
                            <p className="text-sm text-muted-foreground">{entry.task}</p>
                          </div>
                          <p className="font-bold">{formatTime(entry.duration)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="month">
                  <div className="space-y-3">
                    {timeEntries.map((entry) => (
                      <div key={entry.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{entry.project}</h3>
                            <p className="text-sm text-muted-foreground">{entry.task}</p>
                          </div>
                          <p className="font-bold">{formatTime(entry.duration)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="all">
                  <div className="space-y-3">
                    {timeEntries.map((entry) => (
                      <div key={entry.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="font-semibold">{entry.project}</h3>
                            <p className="text-sm text-muted-foreground">{entry.task}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{formatTime(entry.duration)}</p>
                            {entry.billable && (
                              <p className="text-sm text-green-600">
                                ${((entry.duration / 3600) * entry.hourlyRate).toFixed(2)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{entry.startTime.toLocaleDateString()}</span>
                          {entry.billable && (
                            <Badge className="bg-green-500">Billable</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
