import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Images,
  Camera,
  Plus,
  Trash,
  Star,
  Eye,
  Download,
  Share,
  CheckCircle,
  Upload,
  Sparkle,
  Trophy
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { dataStore } from '@/lib/store';
import type { Job } from '@/lib/types';

interface PortfolioItem {
  id: string;
  jobId: string;
  jobTitle: string;
  category: string;
  images: string[];
  description: string;
  beforeAfter?: {
    before: string;
    after: string;
  };
  rating?: number;
  featured: boolean;
  tags: string[];
  completionDate: Date;
}

interface ContractorPortfolioBuilderProps {
  contractorId: string;
  editable?: boolean;
}

export function ContractorPortfolioBuilder({ 
  contractorId,
  editable = true
}: ContractorPortfolioBuilderProps) {
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'gallery' | 'add' | 'categories'>('gallery');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [newItem, setNewItem] = useState<Partial<PortfolioItem>>({
    description: '',
    tags: [],
    featured: false
  });

  useEffect(() => {
    loadPortfolio();
  }, [contractorId]);

  const loadPortfolio = async () => {
    setLoading(true);
    try {
      const allJobs = await dataStore.getJobs();
      
      // Filter completed jobs by contractor
      const completedJobs = allJobs.filter(
        j => j.contractorId === contractorId && j.status === 'completed'
      );
      
      // Build portfolio items from jobs
      const portfolioItems: PortfolioItem[] = completedJobs.map(job => {
        const cost = job.estimatedCost || job.actualCost;
        const value = cost ? (typeof cost === 'object' ? (cost.min + cost.max) / 2 : cost) : 0;
        
        return {
          id: job.id,
          jobId: job.id,
          jobTitle: job.title || 'Untitled Project',
          category: job.serviceCategory || 'General',
          images: [], // Would come from job media
          description: job.description || '',
          rating: job.rating?.overallScore,
          featured: false,
          tags: [job.serviceCategory || 'general'],
          completionDate: new Date(job.completedAt || job.createdAt)
        };
      });
      
      // Sort by completion date (newest first)
      portfolioItems.sort((a, b) => b.completionDate.getTime() - a.completionDate.getTime());
      
      setPortfolio(portfolioItems);
    } catch (error) {
      console.error('Failed to load portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPortfolioItem = () => {
    if (!newItem.jobTitle || !newItem.category) return;
    
    const item: PortfolioItem = {
      id: `portfolio-${Date.now()}`,
      jobId: newItem.jobId || '',
      jobTitle: newItem.jobTitle || 'New Project',
      category: newItem.category || 'General',
      images: newItem.images || [],
      description: newItem.description || '',
      featured: newItem.featured || false,
      tags: newItem.tags || [],
      completionDate: new Date()
    };
    
    setPortfolio([item, ...portfolio]);
    setNewItem({
      description: '',
      tags: [],
      featured: false
    });
    setActiveTab('gallery');
  };

  const handleDeleteItem = (id: string) => {
    setPortfolio(portfolio.filter(item => item.id !== id));
  };

  const handleToggleFeatured = (id: string) => {
    setPortfolio(portfolio.map(item => 
      item.id === id ? { ...item, featured: !item.featured } : item
    ));
  };

  const categories = Array.from(new Set(portfolio.map(item => item.category)));

  if (loading) {
    return (
      <Card className="glass-card border-0">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-32 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const filteredPortfolio = selectedCategory === 'all'
    ? portfolio
    : portfolio.filter(item => item.category === selectedCategory);

  const featuredItems = portfolio.filter(item => item.featured);

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Images className="w-5 h-5 text-primary" weight="duotone" />
          Portfolio Builder
          <Badge variant="secondary">{portfolio.length} projects</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="gallery">Gallery</TabsTrigger>
            <TabsTrigger value="add">Add Project</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="space-y-4 mt-6">
            {/* Category Filter */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('all')}
              >
                All
              </Button>
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Featured Items */}
            {featuredItems.length > 0 && (
              <div className="mb-6">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-yellow-500" />
                  Featured Projects
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {featuredItems.map((item, index) => (
                    <motion.div
                      key={index}
                      className="p-4 rounded-lg bg-background/50 border border-border/50"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="aspect-video bg-muted rounded-lg mb-3 flex items-center justify-center">
                        {item.images.length > 0 ? (
                          <Images className="w-12 h-12 text-muted-foreground" />
                        ) : (
                          <Camera className="w-12 h-12 text-muted-foreground opacity-50" />
                        )}
                      </div>
                      <h5 className="font-semibold mb-1">{item.jobTitle}</h5>
                      <p className="text-xs text-muted-foreground mb-2">{item.category}</p>
                      {item.rating && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm">{item.rating.toFixed(1)}</span>
                        </div>
                      )}
                      {editable && (
                        <div className="flex items-center gap-2 mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleFeatured(item.id)}
                          >
                            Unfeature
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* All Projects */}
            <div>
              <h4 className="text-sm font-semibold mb-3">All Projects</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredPortfolio.map((item, index) => (
                  <motion.div
                    key={index}
                    className="p-4 rounded-lg bg-background/50 border border-border/50"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="aspect-video bg-muted rounded-lg mb-3 flex items-center justify-center relative">
                      {item.images.length > 0 ? (
                        <Images className="w-12 h-12 text-muted-foreground" />
                      ) : (
                        <Camera className="w-12 h-12 text-muted-foreground opacity-50" />
                      )}
                      {item.featured && (
                        <Badge className="absolute top-2 right-2 bg-yellow-500">
                          Featured
                        </Badge>
                      )}
                    </div>
                    <h5 className="font-semibold mb-1">{item.jobTitle}</h5>
                    <p className="text-xs text-muted-foreground mb-2">{item.category}</p>
                    {item.rating && (
                      <div className="flex items-center gap-1 mb-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm">{item.rating.toFixed(1)}</span>
                      </div>
                    )}
                    {editable && (
                      <div className="flex items-center gap-2 mt-3">
                        {!item.featured && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleToggleFeatured(item.id)}
                          >
                            Feature
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="add" className="space-y-4 mt-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="jobTitle">Project Title</Label>
                <Input
                  id="jobTitle"
                  value={newItem.jobTitle || ''}
                  onChange={(e) => setNewItem({ ...newItem, jobTitle: e.target.value })}
                  placeholder="Enter project title"
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={newItem.category || ''}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  placeholder="Enter category"
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newItem.description || ''}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  placeholder="Describe the project..."
                  rows={4}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleAddPortfolioItem}
                  disabled={!newItem.jobTitle || !newItem.category}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add to Portfolio
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4 mt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((category, index) => {
                const categoryCount = portfolio.filter(item => item.category === category).length;
                return (
                  <div key={index} className="p-4 rounded-lg bg-background/50 border border-border/50 text-center">
                    <h4 className="font-semibold mb-1">{category}</h4>
                    <p className="text-sm text-muted-foreground">{categoryCount} projects</p>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

