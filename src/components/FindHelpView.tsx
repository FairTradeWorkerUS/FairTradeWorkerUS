// Find Help View - Help center and resources for contractors
import { useState } from 'react';
import { 
  MagnifyingGlass, 
  BookOpen, 
  GraduationCap, 
  ChatCircle, 
  Question, 
  VideoCamera,
  FileText,
  Users,
  Lightbulb,
  ArrowRight,
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { User } from '@/lib/types';

interface FindHelpViewProps {
  user: User;
}

const helpCategories = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    icon: Lightbulb,
    articles: [
      { id: '1', title: 'How to create your contractor profile', views: 1234 },
      { id: '2', title: 'How to submit your first bid', views: 987 },
      { id: '3', title: 'Understanding the bidding process', views: 756 },
      { id: '4', title: 'Setting up payment methods', views: 654 },
    ],
  },
  {
    id: 'jobs',
    title: 'Jobs & Bidding',
    icon: MagnifyingGlass,
    articles: [
      { id: '5', title: 'How to find the right jobs for you', views: 1123 },
      { id: '6', title: 'Writing winning bids', views: 890 },
      { id: '7', title: 'Managing multiple jobs', views: 678 },
      { id: '8', title: 'Handling job changes and scope creep', views: 567 },
    ],
  },
  {
    id: 'payments',
    title: 'Payments & Earnings',
    icon: FileText,
    articles: [
      { id: '9', title: 'Understanding payment schedules', views: 1456 },
      { id: '10', title: 'How to request payouts', views: 1023 },
      { id: '11', title: 'Tax information for contractors', views: 789 },
      { id: '12', title: 'Payment draw schedules explained', views: 654 },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & Features',
    icon: GraduationCap,
    articles: [
      { id: '13', title: 'Using the route planner', views: 567 },
      { id: '14', title: 'Time tracking best practices', views: 456 },
      { id: '15', title: 'Managing your equipment inventory', views: 345 },
      { id: '16', title: 'Using AI learning features', views: 234 },
    ],
  },
];

const videoTutorials = [
  {
    id: 'v1',
    title: 'Complete Platform Walkthrough',
    duration: '15:32',
    thumbnail: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=400',
  },
  {
    id: 'v2',
    title: 'How to Win More Bids',
    duration: '8:45',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400',
  },
  {
    id: 'v3',
    title: 'Managing Your Earnings',
    duration: '12:18',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400',
  },
];

export function FindHelpView({ user }: FindHelpViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredCategories = helpCategories.filter(cat => {
    if (selectedCategory !== 'all' && cat.id !== selectedCategory) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return cat.title.toLowerCase().includes(query) ||
             cat.articles.some(a => a.title.toLowerCase().includes(query));
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Find Help</h1>
        <p className="text-muted-foreground mt-1">
          Get answers, tutorials, and support resources
        </p>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
            <Input
              placeholder="Search help articles, tutorials, and FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList>
          <TabsTrigger value="all">All Topics</TabsTrigger>
          <TabsTrigger value="getting-started">Getting Started</TabsTrigger>
          <TabsTrigger value="jobs">Jobs & Bidding</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-6 mt-6">
          {/* Help Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCategories.map((category) => {
              const Icon = category.icon;
              return (
                <Card key={category.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="w-6 h-6 text-primary" weight="duotone" />
                      </div>
                      <CardTitle>{category.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[200px]">
                      <div className="space-y-2">
                        {category.articles.map((article) => (
                          <div
                            key={article.id}
                            className="flex items-center justify-between p-2 rounded hover:bg-muted cursor-pointer group"
                          >
                            <div className="flex-1">
                              <p className="text-sm font-medium group-hover:text-primary">
                                {article.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {article.views.toLocaleString()} views
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Video Tutorials */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <VideoCamera className="w-6 h-6 text-primary" weight="duotone" />
                <CardTitle>Video Tutorials</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {videoTutorials.map((video) => (
                  <Card key={video.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                    <div className="relative aspect-video bg-muted rounded-t-lg overflow-hidden">
                      <img 
                        src={video.thumbnail} 
                        alt={video.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {video.duration}
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-2">{video.title}</h4>
                      <Button variant="ghost" size="sm" className="w-full">
                        Watch <ArrowRight size={16} className="ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <ChatCircle className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="font-semibold mb-2">Live Chat Support</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Get instant help from our support team
                </p>
                <Button>Start Chat</Button>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <Users className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="font-semibold mb-2">Community Forum</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Ask questions and learn from other contractors
                </p>
                <Button variant="outline">Visit Forum</Button>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <Question className="w-12 h-12 text-primary mx-auto mb-4" weight="duotone" />
                <h3 className="font-semibold mb-2">FAQs</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Browse frequently asked questions
                </p>
                <Button variant="outline">View FAQs</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

