import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Calendar, 
  User, 
  Tag,
  MagnifyingGlass,
  ArrowRight,
  Clock,
  Eye,
  ShareNetwork
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function BlogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'All Posts', count: 45 },
    { id: 'industry', name: 'Industry News', count: 12 },
    { id: 'tips', name: 'Tips & Guides', count: 18 },
    { id: 'success', name: 'Success Stories', count: 8 },
    { id: 'updates', name: 'Platform Updates', count: 7 },
  ];

  const featuredPost = {
    id: 1,
    title: 'How FairTradeWorker is Revolutionizing the Home Services Industry',
    excerpt: 'Discover how our zero-fee model is changing the game for contractors and homeowners alike. Learn about our mission to create a fair marketplace.',
    author: 'Sarah Johnson',
    date: '2025-01-15',
    category: 'industry',
    readTime: '5 min read',
    views: 1234,
    image: '/hero-background.png',
  };

  const posts = [
    {
      id: 2,
      title: '10 Tips for Creating Winning Bids as a Contractor',
      excerpt: 'Learn proven strategies to create competitive bids that win jobs while maintaining profitability.',
      author: 'Mike Chen',
      date: '2025-01-12',
      category: 'tips',
      readTime: '4 min read',
      views: 856,
    },
    {
      id: 3,
      title: 'Success Story: How One Contractor Tripled Their Business',
      excerpt: 'Read how John Martinez used FairTradeWorker to grow his contracting business from 5 to 15 employees.',
      author: 'Emma Davis',
      date: '2025-01-10',
      category: 'success',
      readTime: '6 min read',
      views: 567,
    },
    {
      id: 4,
      title: 'New Intelligence API Features Coming in 2026',
      excerpt: 'Get a sneak peek at the 46 premium APIs that will unlock on June 1, 2026.',
      author: 'Tech Team',
      date: '2025-01-08',
      category: 'updates',
      readTime: '3 min read',
      views: 432,
    },
    {
      id: 5,
      title: 'How to Choose the Right Contractor for Your Project',
      excerpt: 'A homeowner\'s guide to evaluating contractors, checking credentials, and making the best choice.',
      author: 'Lisa Anderson',
      date: '2025-01-05',
      category: 'tips',
      readTime: '5 min read',
      views: 789,
    },
    {
      id: 6,
      title: 'Territory Operator Spotlight: Building Networks Across Texas',
      excerpt: 'Meet the operators who are building successful contractor networks in their territories.',
      author: 'David Wilson',
      date: '2025-01-03',
      category: 'success',
      readTime: '7 min read',
      views: 321,
    },
  ];

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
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
            <h1 className="text-5xl font-bold mb-4">Blog & News</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Stay updated with industry news, tips, success stories, and platform updates
            </p>
          </div>

          {/* Search */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </motion.div>

        {/* Featured Post */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <Card className="overflow-hidden">
            <div className="md:flex">
              <div className="md:w-1/2 h-64 md:h-auto bg-primary/10 flex items-center justify-center">
                <div className="text-center p-8">
                  <Badge className="mb-4">{featuredPost.category}</Badge>
                  <h2 className="text-3xl font-bold mb-4">{featuredPost.title}</h2>
                  <p className="text-muted-foreground mb-6">{featuredPost.excerpt}</p>
                  <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-6">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {featuredPost.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {featuredPost.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {featuredPost.readTime}
                    </span>
                  </div>
                  <PushableButton size="lg" color="#008bf8">
                    Read Article
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </PushableButton>
                </div>
              </div>
              <div className="md:w-1/2 h-64 md:h-auto bg-gradient-to-br from-primary/20 to-primary/5" />
            </div>
          </Card>
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-5">
              {categories.map((category) => (
                <TabsTrigger key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Posts Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredPosts.map((post) => (
            <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <Badge variant="outline">{post.category}</Badge>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Eye className="w-4 h-4" />
                  {post.views}
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2">{post.title}</h3>
              <p className="text-muted-foreground mb-4 text-sm line-clamp-3">{post.excerpt}</p>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {post.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {post.date}
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {post.readTime}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PushableButton size="sm" color="#008bf8" className="flex-1">
                  Read More
                  <ArrowRight className="w-4 h-4 ml-2" />
                </PushableButton>
                <PushableButton size="sm" color="#f3f4f6" className="border">
                  <ShareNetwork className="w-4 h-4" />
                </PushableButton>
              </div>
            </Card>
          ))}
        </motion.div>

        {/* RSS Feed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <Card className="p-6 bg-primary/5 text-center">
            <h3 className="text-2xl font-bold mb-2">Stay Updated</h3>
            <p className="text-muted-foreground mb-4">
              Subscribe to our RSS feed to get the latest articles delivered to your feed reader
            </p>
            <PushableButton size="lg" color="#008bf8">
              Subscribe to RSS Feed
            </PushableButton>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
