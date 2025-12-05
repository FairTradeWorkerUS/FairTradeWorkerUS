import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Images,
  MagnifyingGlass,
  SlidersHorizontal,
  ShareNetwork,
  Download,
  Heart,
  X,
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Project {
  id: string;
  title: string;
  contractor: string;
  category: string;
  location: string;
  date: string;
  beforeImage: string;
  afterImage: string;
  description: string;
  cost: number;
  duration: string;
  likes: number;
  tags: string[];
}

export function ProjectGallery() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { id: 'all', name: 'All Projects', count: 156 },
    { id: 'roofing', name: 'Roofing', count: 23 },
    { id: 'kitchen', name: 'Kitchen', count: 34 },
    { id: 'bathroom', name: 'Bathroom', count: 28 },
    { id: 'outdoor', name: 'Outdoor', count: 31 },
    { id: 'interior', name: 'Interior', count: 20 },
  ];

  const projects: Project[] = [
    {
      id: '1',
      title: 'Complete Kitchen Remodel',
      contractor: 'ABC Construction',
      category: 'kitchen',
      location: 'Austin, TX',
      date: '2025-01-10',
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      description: 'Full kitchen renovation with new cabinets, countertops, and appliances. Modern design with high-end finishes.',
      cost: 45000,
      duration: '6 weeks',
      likes: 234,
      tags: ['modern', 'luxury', 'renovation'],
    },
    {
      id: '2',
      title: 'Roof Replacement',
      contractor: 'Premium Roofing',
      category: 'roofing',
      location: 'Dallas, TX',
      date: '2025-01-08',
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      description: 'Complete roof replacement with energy-efficient shingles and improved ventilation system.',
      cost: 12000,
      duration: '3 days',
      likes: 156,
      tags: ['roofing', 'energy-efficient'],
    },
    {
      id: '3',
      title: 'Master Bathroom Renovation',
      contractor: 'Luxury Builders',
      category: 'bathroom',
      location: 'Houston, TX',
      date: '2025-01-05',
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      description: 'Spa-like bathroom transformation with walk-in shower, freestanding tub, and custom vanity.',
      cost: 28000,
      duration: '4 weeks',
      likes: 189,
      tags: ['luxury', 'spa', 'renovation'],
    },
    {
      id: '4',
      title: 'Deck & Patio Construction',
      contractor: 'Outdoor Experts',
      category: 'outdoor',
      location: 'San Antonio, TX',
      date: '2025-01-03',
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      description: 'Large composite deck with pergola, outdoor kitchen, and fire pit area.',
      cost: 35000,
      duration: '5 weeks',
      likes: 267,
      tags: ['outdoor', 'entertainment', 'composite'],
    },
  ];

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || project.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Project Gallery</h1>
              <p className="text-muted-foreground">
                Browse completed projects and get inspiration for your next home improvement
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                onClick={() => setViewMode('list')}
              >
                List
              </Button>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Categories */}
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-6">
              {categories.map((category) => (
                <TabsTrigger key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Projects Grid/List */}
        {viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                className="cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                <Card className="overflow-hidden">
                  <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/5">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Images className="w-16 h-16 text-primary/50" />
                    </div>
                    <div className="absolute top-4 right-4">
                      <Badge>{project.category}</Badge>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {project.description}
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        {project.location}
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Heart className="w-4 h-4" />
                        {project.likes}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => setSelectedProject(project)}
              >
                <div className="flex gap-6">
                  <div className="w-48 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Images className="w-12 h-12 text-primary/50" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-xl font-bold mb-1">{project.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{project.contractor}</p>
                      </div>
                      <Badge>{project.category}</Badge>
                    </div>
                    <p className="text-muted-foreground mb-4">{project.description}</p>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {project.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {project.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {project.likes} likes
                      </span>
                      <span className="font-semibold text-foreground">
                        ${project.cost.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Project Detail Modal */}
        <AnimatePresence>
          {selectedProject && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedProject(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-background rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <Card className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-3xl font-bold mb-2">{selectedProject.title}</h2>
                      <p className="text-muted-foreground">{selectedProject.contractor}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedProject(null)}
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h3 className="font-bold mb-2">Before</h3>
                      <div className="h-64 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center">
                        <Images className="w-16 h-16 text-primary/50" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold mb-2">After</h3>
                      <div className="h-64 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center">
                        <Images className="w-16 h-16 text-primary/50" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <p className="text-muted-foreground">{selectedProject.description}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-muted-foreground">Project Cost</span>
                        <p className="text-xl font-bold">${selectedProject.cost.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground">Duration</span>
                        <p className="text-xl font-bold">{selectedProject.duration}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedProject.tags.map((tag) => (
                        <Badge key={tag} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <PushableButton size="lg" color="#008bf8" className="flex-1">
                      <ShareNetwork className="w-4 h-4 mr-2" />
                      Share Project
                    </PushableButton>
                    <PushableButton size="lg" color="#f3f4f6" className="border">
                      <Download className="w-4 h-4 mr-2" />
                      Download Images
                    </PushableButton>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
