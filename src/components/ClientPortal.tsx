import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  House,
  Calendar,
  FileText,
  MessageCircle,
  DollarSign,
  Image,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Share,
  Eye,
  Camera,
  Plus
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Project {
  id: string;
  title: string;
  contractor: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed';
  startDate: string;
  endDate: string;
  budget: number;
  paid: number;
  progress: number;
  photos: string[];
  documents: string[];
  messages: number;
  updates: Update[];
}

interface Update {
  id: string;
  date: string;
  title: string;
  description: string;
  photos?: string[];
  contractor: string;
}

export function ClientPortal() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const projects: Project[] = [
    {
      id: '1',
      title: 'Kitchen Remodel',
      contractor: 'ABC Construction',
      status: 'in-progress',
      startDate: '2025-01-10',
      endDate: '2025-02-15',
      budget: 45000,
      paid: 28000,
      progress: 62,
      photos: ['/hero-background.png', '/hero-background.png'],
      documents: ['contract.pdf', 'permit.pdf'],
      messages: 12,
      updates: [
        {
          id: '1',
          date: '2025-01-18',
          title: 'Demolition Complete',
          description: 'All old cabinets and fixtures have been removed. Ready for electrical work to begin.',
          photos: ['/hero-background.png'],
          contractor: 'John Martinez',
        },
        {
          id: '2',
          date: '2025-01-15',
          title: 'Materials Delivered',
          description: 'All materials have been delivered and inspected. Quality looks excellent!',
          contractor: 'John Martinez',
        },
      ],
    },
    {
      id: '2',
      title: 'Bathroom Renovation',
      contractor: 'Luxury Builders',
      status: 'planning',
      startDate: '2025-02-01',
      endDate: '2025-03-01',
      budget: 28000,
      paid: 5000,
      progress: 18,
      photos: [],
      documents: ['contract.pdf'],
      messages: 3,
      updates: [
        {
          id: '1',
          date: '2025-01-20',
          title: 'Design Approved',
          description: 'Your design selections have been approved. We\'re ordering materials this week.',
          contractor: 'Sarah Johnson',
        },
      ],
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'review':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const totalSpent = projects.reduce((sum, p) => sum + p.paid, 0);
  const activeProjects = projects.filter(p => p.status === 'in-progress').length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <House className="w-10 h-10 text-primary" weight="duotone" />
            <div>
              <h1 className="text-4xl font-bold">Client Portal</h1>
              <p className="text-muted-foreground">
                Track your projects, communicate with contractors, and manage everything in one place
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Active Projects</span>
                <House className="w-5 h-5 text-primary" />
              </div>
              <p className="text-2xl font-bold mt-2">{activeProjects}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Spent</span>
                <DollarSign className="w-5 h-5 text-orange-500" />
              </div>
              <p className="text-2xl font-bold mt-2">${totalSpent.toLocaleString()}</p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Unread Messages</span>
                <MessageCircle className="w-5 h-5 text-blue-500" />
              </div>
              <p className="text-2xl font-bold mt-2">
                {projects.reduce((sum, p) => sum + p.messages, 0)}
              </p>
            </Card>
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Completed</span>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <p className="text-2xl font-bold mt-2">
                {projects.filter(p => p.status === 'completed').length}
              </p>
            </Card>
          </div>
        </div>

        {!selectedProject ? (
          /* Projects List */
          <div className="space-y-4">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold">{project.title}</h3>
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-3">{project.contractor}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ${project.budget.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {project.messages} messages
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-semibold">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>

                <div className="flex items-center gap-2">
                  <PushableButton size="sm" color="#008bf8" className="flex-1">
                    View Details
                  </PushableButton>
                  <Button variant="outline" size="sm">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* Project Detail */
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
                  <h2 className="text-3xl font-bold mb-2">{selectedProject.title}</h2>
                  <p className="text-muted-foreground mb-4">{selectedProject.contractor}</p>
                  <Badge className={getStatusColor(selectedProject.status)}>
                    {selectedProject.status}
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Share className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div>
                  <span className="text-sm text-muted-foreground">Budget</span>
                  <p className="text-2xl font-bold">${selectedProject.budget.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Paid</span>
                  <p className="text-2xl font-bold">${selectedProject.paid.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Remaining</span>
                  <p className="text-2xl font-bold text-green-600">
                    ${(selectedProject.budget - selectedProject.paid).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold">Project Progress</span>
                  <span className="font-bold">{selectedProject.progress}%</span>
                </div>
                <Progress value={selectedProject.progress} className="h-3" />
              </div>
            </Card>

            <Tabs defaultValue="updates" className="space-y-6">
              <TabsList>
                <TabsTrigger value="updates">Updates</TabsTrigger>
                <TabsTrigger value="photos">Photos</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="messages">Messages</TabsTrigger>
              </TabsList>

              <TabsContent value="updates">
                <div className="space-y-4">
                  {selectedProject.updates.map((update) => (
                    <Card key={update.id} className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <Avatar>
                          <AvatarFallback>{update.contractor[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold">{update.contractor}</span>
                            <span className="text-sm text-muted-foreground">
                              {new Date(update.date).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold mb-2">{update.title}</h3>
                          <p className="text-muted-foreground mb-4">{update.description}</p>
                          {update.photos && update.photos.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                              {update.photos.map((photo, index) => (
                                <div
                                  key={index}
                                  className="h-24 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center"
                                >
                                  <Camera className="w-8 h-8 text-primary/50" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="photos">
                <Card className="p-6">
                  <div className="grid grid-cols-3 gap-4">
                    {selectedProject.photos.length > 0 ? (
                      selectedProject.photos.map((photo, index) => (
                        <div
                          key={index}
                          className="aspect-square bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center"
                        >
                          <Camera className="w-12 h-12 text-primary/50" />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-3 text-center py-12">
                        <Camera className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No photos uploaded yet</p>
                      </div>
                    )}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="documents">
                <Card className="p-6">
                  <div className="space-y-3">
                    {selectedProject.documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <span className="font-semibold">{doc}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </Button>
                          <Button variant="outline" size="sm">
                            <Download className="w-4 h-4 mr-2" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="messages">
                <Card className="p-6">
                  <div className="text-center py-12">
                    <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">
                      {selectedProject.messages} messages with {selectedProject.contractor}
                    </p>
                    <PushableButton size="lg" color="#008bf8">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Open Messages
                    </PushableButton>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}
