import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Book, 
  FileText, 
  Video, 
  Download, 
  MagnifyingGlass,
  Play,
  FileArrowDown,
  CheckCircle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function ResourceCenter() {
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'getting-started', name: 'Getting Started', icon: Play, count: 12 },
    { id: 'contractors', name: 'For Contractors', icon: FileText, count: 24 },
    { id: 'homeowners', name: 'For Homeowners', icon: Book, count: 18 },
    { id: 'operators', name: 'For Operators', icon: Video, count: 15 },
    { id: 'api', name: 'API Documentation', icon: FileArrowDown, count: 8 },
  ];

  const resources = [
    {
      id: 1,
      title: 'Complete Guide to Posting Your First Job',
      category: 'homeowners',
      type: 'guide',
      description: 'Step-by-step guide on how to post a job, receive bids, and hire contractors.',
      downloadCount: 1234,
      updated: '2025-01-10',
    },
    {
      id: 2,
      title: 'Contractor Onboarding Checklist',
      category: 'contractors',
      type: 'template',
      description: 'Everything you need to get started as a contractor on FairTradeWorker.',
      downloadCount: 856,
      updated: '2025-01-08',
    },
    {
      id: 3,
      title: 'Territory Management Best Practices',
      category: 'operators',
      type: 'guide',
      description: 'Learn how to effectively manage your territory and build your contractor network.',
      downloadCount: 432,
      updated: '2025-01-05',
    },
    {
      id: 4,
      title: 'API Integration Tutorial',
      category: 'api',
      type: 'tutorial',
      description: 'Complete tutorial on integrating FairTradeWorker Intelligence APIs.',
      downloadCount: 234,
      updated: '2025-01-03',
    },
    {
      id: 5,
      title: 'Video: How to Create Winning Bids',
      category: 'contractors',
      type: 'video',
      description: 'Watch this video to learn strategies for creating competitive bids.',
      downloadCount: 567,
      updated: '2024-12-28',
    },
    {
      id: 6,
      title: 'Invoice Template Pack',
      category: 'contractors',
      type: 'template',
      description: 'Professional invoice templates for contractors.',
      downloadCount: 789,
      updated: '2024-12-20',
    },
  ];

  const featured = resources.slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <PushableButton
            onClick={() => window.history.back()}
            size="sm"
            color="#f3f4f6"
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </PushableButton>
          
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold mb-4">Resource Center</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Guides, tutorials, templates, and documentation to help you succeed on FairTradeWorker
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
          <div className="grid md:grid-cols-5 gap-4">
            {categories.map((category) => (
              <Card
                key={category.id}
                className="p-6 cursor-pointer hover:shadow-lg transition-shadow text-center"
              >
                <category.icon className="w-8 h-8 text-primary mx-auto mb-3" weight="duotone" />
                <h3 className="font-bold mb-1">{category.name}</h3>
                <p className="text-sm text-muted-foreground">{category.count} resources</p>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Featured Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold mb-6">Featured Resources</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {featured.map((resource) => (
              <Card key={resource.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="outline">{resource.type}</Badge>
                  <Download className="w-5 h-5 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                <p className="text-muted-foreground mb-4 text-sm">{resource.description}</p>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{resource.downloadCount} downloads</span>
                  <span>Updated {resource.updated}</span>
                </div>
                <PushableButton
                  size="sm"
                  color="#008bf8"
                  className="w-full mt-4"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </PushableButton>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* All Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Tabs defaultValue="all" className="space-y-6">
            <TabsList>
              <TabsTrigger value="all">All Resources</TabsTrigger>
              <TabsTrigger value="guides">Guides</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="videos">Videos</TabsTrigger>
              <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <div className="space-y-4">
                {resources.map((resource) => (
                  <Card key={resource.id} className="p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Badge variant="outline">{resource.type}</Badge>
                          <h3 className="text-xl font-bold">{resource.title}</h3>
                        </div>
                        <p className="text-muted-foreground mb-3">{resource.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Download className="w-4 h-4" />
                            {resource.downloadCount} downloads
                          </span>
                          <span>Updated {resource.updated}</span>
                        </div>
                      </div>
                      <PushableButton size="sm" color="#008bf8">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </PushableButton>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="guides">
              <div className="space-y-4">
                {resources.filter(r => r.type === 'guide').map((resource) => (
                  <Card key={resource.id} className="p-6">
                    <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                    <p className="text-muted-foreground">{resource.description}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="templates">
              <div className="space-y-4">
                {resources.filter(r => r.type === 'template').map((resource) => (
                  <Card key={resource.id} className="p-6">
                    <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                    <p className="text-muted-foreground">{resource.description}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="videos">
              <div className="space-y-4">
                {resources.filter(r => r.type === 'video').map((resource) => (
                  <Card key={resource.id} className="p-6">
                    <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                    <p className="text-muted-foreground">{resource.description}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tutorials">
              <div className="space-y-4">
                {resources.filter(r => r.type === 'tutorial').map((resource) => (
                  <Card key={resource.id} className="p-6">
                    <h3 className="text-xl font-bold mb-2">{resource.title}</h3>
                    <p className="text-muted-foreground">{resource.description}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
