import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChatCircle,
  Plus,
  MagnifyingGlass,
  Fire,
  Clock,
  User,
  ThumbsUp,
  ChatCircleDots,
  PushPin,
  Lock,
  CheckCircle,
  TrendUp,
  Eye,
  ArrowRight
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ForumTopic {
  id: string;
  title: string;
  author: string;
  authorRole: 'contractor' | 'homeowner' | 'operator';
  category: string;
  replies: number;
  views: number;
  likes: number;
  lastActivity: string;
  pinned: boolean;
  locked: boolean;
  tags: string[];
  excerpt: string;
  isHot: boolean;
}

interface ForumReply {
  id: string;
  author: string;
  authorRole: 'contractor' | 'homeowner' | 'operator';
  content: string;
  timestamp: string;
  likes: number;
  isAuthor: boolean;
  verified: boolean;
}

export function CommunityForum() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTopic, setSelectedTopic] = useState<ForumTopic | null>(null);
  const [showNewTopic, setShowNewTopic] = useState(false);
  const [newTopicData, setNewTopicData] = useState({
    title: '',
    category: 'general',
    content: '',
    tags: '',
  });

  const categories = [
    { id: 'all', name: 'All Topics', icon: ChatCircle },
    { id: 'general', name: 'General Discussion', icon: ChatCircleDots },
    { id: 'business', name: 'Business Tips', icon: TrendUp },
    { id: 'technical', name: 'Technical Help', icon: CheckCircle },
    { id: 'qa', name: 'Q&A', icon: ChatCircle },
  ];

  const topics: ForumTopic[] = [
    {
      id: '1',
      title: 'Best practices for creating winning bids?',
      author: 'John Martinez',
      authorRole: 'contractor',
      category: 'business',
      replies: 45,
      views: 1234,
      likes: 89,
      lastActivity: '2 hours ago',
      pinned: true,
      locked: false,
      tags: ['bidding', 'business', 'tips'],
      excerpt: 'I\'ve been using FairTradeWorker for 6 months and want to share what I\'ve learned about creating bids that win jobs...',
      isHot: true,
    },
    {
      id: '2',
      title: 'How to handle difficult clients?',
      author: 'Sarah Johnson',
      authorRole: 'contractor',
      category: 'general',
      replies: 32,
      views: 856,
      likes: 67,
      lastActivity: '5 hours ago',
      pinned: false,
      locked: false,
      tags: ['clients', 'communication'],
      excerpt: 'Looking for advice on managing challenging client relationships while maintaining professionalism...',
      isHot: true,
    },
    {
      id: '3',
      title: 'Tax deductions for contractors - what can I claim?',
      author: 'Mike Chen',
      authorRole: 'contractor',
      category: 'business',
      replies: 28,
      views: 567,
      likes: 43,
      lastActivity: '1 day ago',
      pinned: false,
      locked: false,
      tags: ['tax', 'deductions', 'business'],
      excerpt: 'Comprehensive guide to tax deductions available to contractors. Let\'s share our experiences...',
      isHot: false,
    },
    {
      id: '4',
      title: 'First 300 Territory Operator - My Experience',
      author: 'David Wilson',
      authorRole: 'operator',
      category: 'general',
      replies: 19,
      views: 432,
      likes: 34,
      lastActivity: '2 days ago',
      pinned: false,
      locked: false,
      tags: ['territory', 'first-300', 'operator'],
      excerpt: 'I was one of the first 300 operators. Here\'s my story of building a network across Texas...',
      isHot: false,
    },
    {
      id: '5',
      title: 'How do I verify contractor credentials?',
      author: 'Lisa Anderson',
      authorRole: 'homeowner',
      category: 'qa',
      replies: 15,
      views: 321,
      likes: 21,
      lastActivity: '3 days ago',
      pinned: false,
      locked: false,
      tags: ['verification', 'safety', 'homeowner'],
      excerpt: 'As a homeowner, I want to make sure I\'m hiring qualified contractors. What should I check?',
      isHot: false,
    },
  ];

  const replies: ForumReply[] = [
    {
      id: '1',
      author: 'Sarah Johnson',
      authorRole: 'contractor',
      content: 'Great question! I\'ve found that the key to winning bids is being specific about materials and timeline. Always include a detailed breakdown...',
      timestamp: '2 hours ago',
      likes: 12,
      isAuthor: false,
      verified: true,
    },
    {
      id: '2',
      author: 'Mike Chen',
      authorRole: 'contractor',
      content: 'I agree with Sarah. Also, make sure to highlight your unique value proposition. What makes you different from other contractors?',
      timestamp: '1 hour ago',
      likes: 8,
      isAuthor: false,
      verified: true,
    },
  ];

  const filteredTopics = topics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         topic.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || topic.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateTopic = () => {
    if (!newTopicData.title || !newTopicData.content) {
      return;
    }
    // In a real app, this would create a new topic
    setShowNewTopic(false);
    setNewTopicData({ title: '', category: 'general', content: '', tags: '' });
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <ChatCircle className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Community Forum</h1>
              </div>
              <p className="text-muted-foreground">
                Connect with other contractors, homeowners, and operators. Share tips, ask questions, and learn from the community.
              </p>
            </div>
            <PushableButton
              onClick={() => setShowNewTopic(true)}
              size="lg"
              color="#008bf8"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Topic
            </PushableButton>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search topics, questions, discussions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {!selectedTopic ? (
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Categories Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-4">
                <h2 className="font-bold mb-4">Categories</h2>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors flex items-center gap-2 ${
                        selectedCategory === cat.id
                          ? 'bg-primary text-white'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <cat.icon className="w-5 h-5" />
                      {cat.name}
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            {/* Topics List */}
            <div className="lg:col-span-3">
              <div className="space-y-4">
                {filteredTopics.map((topic) => (
                  <Card
                    key={topic.id}
                    className="p-6 cursor-pointer hover:shadow-lg transition-shadow"
                    onClick={() => setSelectedTopic(topic)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {topic.pinned && (
                            <PushPin className="w-4 h-4 text-primary" weight="fill" />
                          )}
                          {topic.locked && (
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          )}
                          {topic.isHot && (
                            <Badge className="bg-red-500">
                              <Fire className="w-3 h-3 mr-1" />
                              Hot
                            </Badge>
                          )}
                          <Badge variant="outline">{topic.category}</Badge>
                          <h3 className="text-xl font-bold flex-1">{topic.title}</h3>
                        </div>
                        <p className="text-muted-foreground mb-3 line-clamp-2">
                          {topic.excerpt}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <User className="w-4 h-4" />
                            <span>{topic.author}</span>
                            {topic.authorRole === 'contractor' && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {topic.lastActivity}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <ChatCircleDots className="w-4 h-4" />
                            {topic.replies} replies
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Eye className="w-4 h-4" />
                            {topic.views} views
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <ThumbsUp className="w-4 h-4" />
                            {topic.likes} likes
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {topic.tags.map((tag) => (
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
            </div>
          </div>
        ) : (
          /* Topic Detail View */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedTopic(null)}
              className="mb-4"
            >
              <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
              Back to Topics
            </Button>

            <Card className="p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    {selectedTopic.pinned && (
                      <PushPin className="w-4 h-4 text-primary" weight="fill" />
                    )}
                    <Badge variant="outline">{selectedTopic.category}</Badge>
                    {selectedTopic.isHot && (
                      <Badge className="bg-red-500">
                        <Fire className="w-3 h-3 mr-1" />
                        Hot
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-3xl font-bold mb-4">{selectedTopic.title}</h2>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Avatar>
                        <AvatarFallback>{selectedTopic.author[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold">{selectedTopic.author}</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedTopic.authorRole} • {selectedTopic.lastActivity}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-lg mb-4">{selectedTopic.excerpt}</p>
                  <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm">
                      <ThumbsUp className="w-4 h-4 mr-2" />
                      {selectedTopic.likes}
                    </Button>
                    <Button variant="outline" size="sm">
                      <ChatCircleDots className="w-4 h-4 mr-2" />
                      Reply
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Replies */}
            <div className="space-y-4 mb-6">
              <h3 className="text-2xl font-bold mb-4">
                {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
              </h3>
              {replies.map((reply) => (
                <Card key={reply.id} className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarFallback>{reply.author[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">{reply.author}</span>
                        {reply.verified && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                        <Badge variant="outline" className="text-xs">
                          {reply.authorRole}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {reply.timestamp}
                        </span>
                      </div>
                      <p className="text-muted-foreground mb-4">{reply.content}</p>
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm">
                          <ThumbsUp className="w-4 h-4 mr-2" />
                          {reply.likes}
                        </Button>
                        <Button variant="ghost" size="sm">
                          Reply
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Reply Form */}
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Post a Reply</h3>
              <Textarea
                placeholder="Write your reply..."
                rows={6}
                className="mb-4"
              />
              <PushableButton size="lg" color="#008bf8">
                Post Reply
              </PushableButton>
            </Card>
          </div>
        )}

        {/* New Topic Modal */}
        {showNewTopic && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-background rounded-lg max-w-2xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Create New Topic</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNewTopic(false)}
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="topic-title">Title</Label>
                  <Input
                    id="topic-title"
                    value={newTopicData.title}
                    onChange={(e) => setNewTopicData({ ...newTopicData, title: e.target.value })}
                    placeholder="Enter topic title"
                  />
                </div>
                <div>
                  <Label htmlFor="topic-category">Category</Label>
                  <Select
                    value={newTopicData.category}
                    onValueChange={(value) => setNewTopicData({ ...newTopicData, category: value })}
                  >
                    <SelectTrigger id="topic-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Discussion</SelectItem>
                      <SelectItem value="business">Business Tips</SelectItem>
                      <SelectItem value="technical">Technical Help</SelectItem>
                      <SelectItem value="qa">Q&A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="topic-content">Content</Label>
                  <Textarea
                    id="topic-content"
                    value={newTopicData.content}
                    onChange={(e) => setNewTopicData({ ...newTopicData, content: e.target.value })}
                    placeholder="Write your topic content..."
                    rows={8}
                  />
                </div>
                <div>
                  <Label htmlFor="topic-tags">Tags (comma-separated)</Label>
                  <Input
                    id="topic-tags"
                    value={newTopicData.tags}
                    onChange={(e) => setNewTopicData({ ...newTopicData, tags: e.target.value })}
                    placeholder="bidding, business, tips"
                  />
                </div>
                <div className="flex gap-4">
                  <PushableButton
                    onClick={handleCreateTopic}
                    size="lg"
                    color="#008bf8"
                    className="flex-1"
                  >
                    Create Topic
                  </PushableButton>
                  <Button
                    variant="outline"
                    onClick={() => setShowNewTopic(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
