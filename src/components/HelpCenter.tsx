import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import {
  Question,
  MagnifyingGlass,
  BookOpen,
  GraduationCap,
  Lightbulb,
  ChatCircle,
  ArrowRight,
  CaretDown,
  CaretUp,
  CheckCircle,
  X,
  Book,
  Video,
  Article,
  Phone,
  Envelope,
  Clock,
  Star
} from '@phosphor-icons/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  helpful?: number;
  views?: number;
}

interface Article {
  id: string;
  title: string;
  description: string;
  category: string;
  content: string;
  readTime: number;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface Guide {
  id: string;
  title: string;
  description: string;
  steps: string[];
  estimatedTime: string;
  category: string;
}

const faqData: FAQItem[] = [
  {
    id: '1',
    question: 'How does FairTradeWorker work?',
    answer: 'FairTradeWorker connects homeowners with verified contractors through AI-powered matching. Post a job (with video for best results), receive contractor bids, select your preferred contractor, and manage everything through our secure platform. Contractors keep 100% of earnings with zero platform fees.',
    category: 'general',
    tags: ['getting-started', 'how-it-works'],
    helpful: 124,
    views: 1523
  },
  {
    id: '2',
    question: 'Are there fees for contractors?',
    answer: 'No! Contractors pay zero platform fees and keep 100% of what they earn. The only fee is the $20 platform fee paid by homeowners when they post a job. This ensures fair compensation for all skilled tradespeople.',
    category: 'contractors',
    tags: ['fees', 'pricing', 'contractors'],
    helpful: 98,
    views: 892
  },
  {
    id: '3',
    question: 'How do I claim a territory?',
    answer: 'Visit the Territories page, select your desired county or ZIP code, and click "Claim Territory". First 300 territories are FREE forever. After that, it\'s a $500 one-time fee plus $20/month. You\'ll manage the contractor network in your area and earn passive income.',
    category: 'operators',
    tags: ['territories', 'operators', 'claiming'],
    helpful: 67,
    views: 456
  },
  {
    id: '4',
    question: 'What payment methods are accepted?',
    answer: 'We accept credit cards, debit cards, bank transfers, and digital wallets. Homeowners can choose full payment, 3-month installments (2% fee), or 12-month 0% financing for qualified customers. All payments are secured with Stripe and held in escrow until job completion.',
    category: 'payments',
    tags: ['payment', 'financing', 'security'],
    helpful: 112,
    views: 1034
  },
  {
    id: '5',
    question: 'How does the warranty system work?',
    answer: 'Contractors have 3 opportunities to fix warranty issues. If they don\'t effectively resolve the problem, they\'re removed from the platform. Our "Make it Right" policy ensures all warranty work looks and functions as intended. Contractors can reduce warranty claims through our 2-week forgiveness program.',
    category: 'warranty',
    tags: ['warranty', 'quality', 'contractors'],
    helpful: 89,
    views: 678
  },
  {
    id: '6',
    question: 'Can I post multiple jobs at once?',
    answer: 'Yes! You can post as many jobs as needed. Each job has its own $20 platform fee. Post jobs for different projects, different contractors, or bundle related work. Our AI matching will connect each job with the best contractors.',
    category: 'homeowners',
    tags: ['posting', 'multiple-jobs', 'homeowners'],
    helpful: 45,
    views: 321
  },
  {
    id: '7',
    question: 'How do contractor ratings work?',
    answer: 'After job completion, homeowners can rate contractors on a 100-point scale and leave reviews. Ratings consider communication, quality, timeliness, and professionalism. Contractors with higher ratings get priority matching for new jobs.',
    category: 'contractors',
    tags: ['ratings', 'reviews', 'quality'],
    helpful: 76,
    views: 567
  },
  {
    id: '8',
    question: 'What if I need to cancel a job?',
    answer: 'You can cancel a job at any time before a contractor is assigned. If cancelled after assignment, cancellation policies apply based on project stage. Funds in escrow will be returned minus any completed work. Contact support for assistance with cancellations.',
    category: 'homeowners',
    tags: ['cancellation', 'refunds', 'jobs'],
    helpful: 54,
    views: 423
  },
  {
    id: '9',
    question: 'How do I become a verified contractor?',
    answer: 'Complete your contractor profile with licenses, insurance, and certifications. Our verification team reviews all submissions within 24-48 hours. Verified contractors get priority in job matching and can access premium features.',
    category: 'contractors',
    tags: ['verification', 'contractors', 'profile'],
    helpful: 91,
    views: 789
  },
  {
    id: '10',
    question: 'What territories are available?',
    answer: 'We operate across all 50 US states through our territory system. Currently, Texas has full coverage with all 254 counties available. Check the Territories page to see available areas and claim your territory. New territories open regularly.',
    category: 'operators',
    tags: ['territories', 'availability', 'coverage'],
    helpful: 103,
    views: 654
  }
];

const articles: Article[] = [
  {
    id: '1',
    title: 'Getting Started: Your First Job Post',
    description: 'Learn how to post your first job and get matched with qualified contractors.',
    category: 'homeowners',
    content: 'Posting your first job is easy. Start by selecting your service category, then provide details about your project. For best results, upload a video showing the work needed. Our AI will analyze it and provide estimates.',
    readTime: 5,
    tags: ['posting', 'getting-started', 'homeowners'],
    difficulty: 'beginner'
  },
  {
    id: '2',
    title: 'Maximizing Your Contractor Profile',
    description: 'Tips for creating a profile that attracts the best jobs.',
    category: 'contractors',
    content: 'Your contractor profile is your storefront. Add professional photos, detailed descriptions of your specialties, and showcase completed projects. Verified contractors with complete profiles get 3x more job matches.',
    readTime: 8,
    tags: ['profile', 'contractors', 'optimization'],
    difficulty: 'intermediate'
  },
  {
    id: '3',
    title: 'Understanding Territory Economics',
    description: 'How territory operators earn and build their network.',
    category: 'operators',
    content: 'Territory operators earn through contractor network management. First 300 territories are FREE. After that, you pay $500 one-time plus $20/month to maintain your territory and earn passive income from local job activity.',
    readTime: 10,
    tags: ['territories', 'operators', 'economics'],
    difficulty: 'intermediate'
  }
];

const guides: Guide[] = [
  {
    id: '1',
    title: 'Post Your First Job in 5 Steps',
    description: 'Complete guide to posting your first home improvement job.',
    steps: [
      'Sign up and create your homeowner profile',
      'Navigate to "Post a Job" and select your service category',
      'Fill in job details (location, urgency, description)',
      'Upload photos or video for better contractor understanding',
      'Review and publish your job post'
    ],
    estimatedTime: '10 minutes',
    category: 'homeowners'
  },
  {
    id: '2',
    title: 'Become a Verified Contractor',
    description: 'Step-by-step process to get verified and start accepting jobs.',
    steps: [
      'Complete your contractor profile with basic information',
      'Upload required licenses and certifications',
      'Add insurance documentation',
      'Submit portfolio examples of your work',
      'Wait for verification (24-48 hours)'
    ],
    estimatedTime: '20 minutes',
    category: 'contractors'
  },
  {
    id: '3',
    title: 'Claim Your First Territory',
    description: 'How to become a territory operator and start building your network.',
    steps: [
      'Browse available territories on the Territories page',
      'Select a county or ZIP code you want to manage',
      'Review territory pricing and requirements',
      'Complete territory claim form',
      'Start recruiting contractors for your area'
    ],
    estimatedTime: '15 minutes',
    category: 'operators'
  }
];

const categories = ['all', 'general', 'homeowners', 'contractors', 'operators', 'payments', 'warranty'];

export function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [helpfulCounts, setHelpfulCounts] = useState<Record<string, number>>({});

  const filteredFAQs = useMemo(() => {
    let filtered = faqData;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(faq => faq.category === selectedCategory);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(faq =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  }, [searchQuery, selectedCategory]);

  const handleHelpful = (faqId: string) => {
    setHelpfulCounts(prev => ({
      ...prev,
      [faqId]: (prev[faqId] || faqData.find(f => f.id === faqId)?.helpful || 0) + 1
    }));
  };

  const popularFAQs = faqData.sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center mb-4"
          >
            <div className="p-4 rounded-2xl bg-primary/10">
              <Question className="w-12 h-12 text-primary" weight="fill" />
            </div>
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-bold">Help Center</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find answers to common questions, learn how to use the platform, and get support
          </p>
        </div>

        {/* Search Bar */}
        <Card className="glass-card border-0">
          <CardContent className="p-6">
            <div className="relative">
              <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search for help articles, FAQs, or guides..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="glass-card border-0 cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-6 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-3 text-primary" weight="duotone" />
              <h3 className="font-semibold mb-1">Knowledge Base</h3>
              <p className="text-sm text-muted-foreground">In-depth articles and guides</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-6 text-center">
              <GraduationCap className="w-8 h-8 mx-auto mb-3 text-accent" weight="duotone" />
              <h3 className="font-semibold mb-1">Video Tutorials</h3>
              <p className="text-sm text-muted-foreground">Step-by-step video guides</p>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 cursor-pointer hover:shadow-lg transition-all">
            <CardContent className="p-6 text-center">
              <ChatCircle className="w-8 h-8 mx-auto mb-3 text-secondary" weight="duotone" />
              <h3 className="font-semibold mb-1">Contact Support</h3>
              <p className="text-sm text-muted-foreground">Get help from our team</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="faq" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="faq">
              <Question className="w-4 h-4 mr-2" />
              FAQs
            </TabsTrigger>
            <TabsTrigger value="articles">
              <Book className="w-4 h-4 mr-2" />
              Articles
            </TabsTrigger>
            <TabsTrigger value="guides">
              <GraduationCap className="w-4 h-4 mr-2" />
              Guides
            </TabsTrigger>
            <TabsTrigger value="contact">
              <ChatCircle className="w-4 h-4 mr-2" />
              Contact
            </TabsTrigger>
          </TabsList>

          <TabsContent value="faq" className="space-y-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="capitalize"
                >
                  {category === 'all' ? 'All Categories' : category}
                </Button>
              ))}
            </div>

            {/* Popular FAQs */}
            {!searchQuery && selectedCategory === 'all' && (
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" weight="fill" />
                    Popular Questions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {popularFAQs.map(faq => (
                    <button
                      key={faq.id}
                      onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                      className="w-full text-left p-3 rounded-lg hover:bg-background/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{faq.question}</span>
                        {expandedFAQ === faq.id ? (
                          <CaretUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <CaretDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                      <AnimatePresence>
                        {expandedFAQ === faq.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2 text-sm text-muted-foreground"
                          >
                            {faq.answer}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* FAQ List */}
            <div className="space-y-3">
              {filteredFAQs.length === 0 ? (
                <Card className="glass-card border-0">
                  <CardContent className="p-12 text-center">
                    <Question className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No FAQs Found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search or category filter
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredFAQs.map((faq, index) => (
                  <motion.div
                    key={faq.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="glass-card border-0">
                      <CardContent className="p-6">
                        <button
                          onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                          className="w-full text-left"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-lg">{faq.question}</h3>
                                <Badge variant="outline" className="text-xs">
                                  {faq.category}
                                </Badge>
                              </div>
                              <AnimatePresence>
                                {expandedFAQ === faq.id && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-3 text-muted-foreground"
                                  >
                                    <p className="mb-4">{faq.answer}</p>
                                    <div className="flex flex-wrap gap-2">
                                      {faq.tags.map(tag => (
                                        <Badge key={tag} variant="secondary" className="text-xs">
                                          {tag}
                                        </Badge>
                                      ))}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                            {expandedFAQ === faq.id ? (
                              <CaretUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                            ) : (
                              <CaretDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                            )}
                          </div>
                        </button>
                        
                        {expandedFAQ === faq.id && (
                          <div className="mt-4 pt-4 border-t flex items-center gap-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleHelpful(faq.id);
                              }}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Helpful ({(helpfulCounts[faq.id] || faq.helpful || 0)})
                            </Button>
                            <span className="text-xs text-muted-foreground">
                              {faq.views || 0} views
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="articles" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {articles.map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card border-0 h-full cursor-pointer hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Article className="w-5 h-5 text-primary" />
                        <Badge variant="outline" className="text-xs">
                          {article.difficulty}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{article.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {article.description}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.readTime} min read
                        </span>
                        <Button variant="ghost" size="sm">
                          Read More
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="guides" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {guides.map((guide, index) => (
                <motion.div
                  key={guide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="text-xl">{guide.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">{guide.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 mb-4">
                        {guide.steps.map((step, stepIndex) => (
                          <div key={stepIndex} className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                              {stepIndex + 1}
                            </div>
                            <p className="text-sm flex-1">{step}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {guide.estimatedTime}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {guide.category}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contact" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="glass-card border-0">
                <CardContent className="p-6 text-center">
                  <Envelope className="w-8 h-8 mx-auto mb-3 text-primary" weight="duotone" />
                  <h3 className="font-semibold mb-2">Email Support</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Get help via email
                  </p>
                  <Button variant="outline" className="w-full">
                    support@fairtradeworker.com
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardContent className="p-6 text-center">
                  <Phone className="w-8 h-8 mx-auto mb-3 text-accent" weight="duotone" />
                  <h3 className="font-semibold mb-2">Phone Support</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Mon-Fri, 9AM-5PM EST
                  </p>
                  <Button variant="outline" className="w-full">
                    (555) 123-4567
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardContent className="p-6 text-center">
                  <ChatCircle className="w-8 h-8 mx-auto mb-3 text-secondary" weight="duotone" />
                  <h3 className="font-semibold mb-2">Live Chat</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Available 24/7
                  </p>
                  <Button className="w-full">
                    Start Chat
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}

