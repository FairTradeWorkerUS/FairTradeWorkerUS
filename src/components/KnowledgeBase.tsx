import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Book,
  MagnifyingGlass,
  BookOpen,
  Star,
  Clock,
  User,
  Tag,
  TrendUp,
  SlidersHorizontal,
  Download,
  Share,
  Bookmark
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Article {
  id: string;
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: number;
  views: number;
  helpful: number;
  tags: string[];
  excerpt: string;
  featured: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export function KnowledgeBase() {
  const [articles, setArticles] = useState<Article[]>([
    {
      id: '1',
      title: 'How to Create Winning Bids',
      category: 'Business',
      author: 'John Martinez',
      date: '2025-01-15',
      readTime: 8,
      views: 1234,
      helpful: 89,
      tags: ['bidding', 'business', 'tips'],
      excerpt: 'Learn the secrets to creating bids that win jobs. This comprehensive guide covers pricing strategies, proposal writing, and presentation techniques.',
      featured: true,
      difficulty: 'intermediate',
    },
    {
      id: '2',
      title: 'Tax Deductions for Contractors',
      category: 'Finance',
      author: 'Sarah Johnson',
      date: '2025-01-12',
      readTime: 12,
      views: 856,
      helpful: 67,
      tags: ['tax', 'deductions', 'finance'],
      excerpt: 'Complete guide to tax deductions available to contractors. Learn what you can claim and how to maximize your tax savings.',
      featured: true,
      difficulty: 'beginner',
    },
    {
      id: '3',
      title: 'Advanced Project Management Techniques',
      category: 'Project Management',
      author: 'Mike Chen',
      date: '2025-01-10',
      readTime: 15,
      views: 567,
      helpful: 43,
      tags: ['project-management', 'advanced', 'techniques'],
      excerpt: 'Master advanced project management techniques to improve efficiency and profitability. Includes scheduling, resource allocation, and risk management.',
      featured: false,
      difficulty: 'advanced',
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const categories = ['all', 'Business', 'Finance', 'Project Management', 'Marketing', 'Legal', 'Safety'];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || article.category === filterCategory;
    const matchesDifficulty = filterDifficulty === 'all' || article.difficulty === filterDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Book className="w-10 h-10 text-primary" weight="duotone" />
            <div>
              <h1 className="text-4xl font-bold">Knowledge Base</h1>
              <p className="text-muted-foreground">
                Comprehensive guides, tutorials, and resources for contractors
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search articles, guides, tutorials..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-14 text-lg"
            />
          </div>

          {/* Filters */}
          <Card className="p-4">
            <div className="flex gap-4">
              <div className="w-48">
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat === 'all' ? 'All Categories' : cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-48">
                <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </div>

        {!selectedArticle ? (
          /* Articles List */
          <div className="space-y-4">
            {filteredArticles.map((article) => (
              <Card
                key={article.id}
                className={`p-6 hover:shadow-lg transition-shadow cursor-pointer ${
                  article.featured ? 'border-2 border-primary bg-primary/5' : ''
                }`}
                onClick={() => setSelectedArticle(article)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {article.featured && (
                        <Badge className="bg-primary">
                          <Star className="w-3 h-3 mr-1" />
                          Featured
                        </Badge>
                      )}
                      <Badge variant="outline">{article.category}</Badge>
                      <Badge
                        className={
                          article.difficulty === 'beginner' ? 'bg-green-500' :
                          article.difficulty === 'intermediate' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }
                      >
                        {article.difficulty}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{article.title}</h3>
                    <p className="text-muted-foreground mb-4">{article.excerpt}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {article.author}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {article.readTime} min read
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendUp className="w-4 h-4" />
                        {article.views} views
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        {article.helpful} helpful
                      </div>
                      <span>{new Date(article.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {article.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          /* Article Detail */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedArticle(null)}
              className="mb-4"
            >
              ← Back to Articles
            </Button>

            <Card className="p-8">
              <div className="flex items-center gap-2 mb-4">
                {selectedArticle.featured && (
                  <Badge className="bg-primary">
                    <Star className="w-3 h-3 mr-1" />
                    Featured
                  </Badge>
                )}
                <Badge variant="outline">{selectedArticle.category}</Badge>
                <Badge
                  className={
                    selectedArticle.difficulty === 'beginner' ? 'bg-green-500' :
                    selectedArticle.difficulty === 'intermediate' ? 'bg-yellow-500' :
                    'bg-red-500'
                  }
                >
                  {selectedArticle.difficulty}
                </Badge>
              </div>
              <h1 className="text-4xl font-bold mb-4">{selectedArticle.title}</h1>
              <div className="flex items-center gap-4 text-muted-foreground mb-6">
                <span>By {selectedArticle.author}</span>
                <span>•</span>
                <span>{new Date(selectedArticle.date).toLocaleDateString()}</span>
                <span>•</span>
                <span>{selectedArticle.readTime} min read</span>
                <span>•</span>
                <span>{selectedArticle.views} views</span>
              </div>

              <div className="prose max-w-none mb-6">
                <p className="text-lg text-muted-foreground mb-6">{selectedArticle.excerpt}</p>
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Introduction</h2>
                  <p>This comprehensive guide will walk you through everything you need to know about {selectedArticle.title.toLowerCase()}.</p>
                  
                  <h2 className="text-2xl font-bold">Key Concepts</h2>
                  <p>Understanding the fundamental concepts is crucial for success in this area.</p>
                  
                  <h2 className="text-2xl font-bold">Best Practices</h2>
                  <p>Follow these proven best practices to achieve optimal results.</p>
                  
                  <h2 className="text-2xl font-bold">Conclusion</h2>
                  <p>By following the guidelines in this article, you'll be well-equipped to succeed.</p>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-6 border-t">
                <Button variant="outline">
                  <Bookmark className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline">
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Was this helpful?</span>
                  <Button variant="outline" size="sm">
                    <Star className="w-4 h-4 mr-1" />
                    Yes ({selectedArticle.helpful})
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
