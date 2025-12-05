import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Star,
  ArrowRight,
  Calendar,
  MapPin,
  CurrencyDollar,
  Users,
  CheckCircle,
  Quotes,
  ShareNetwork
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SuccessStory {
  id: string;
  title: string;
  contractor: string;
  contractorLocation: string;
  homeowner: string;
  category: string;
  projectValue: number;
  projectDuration: string;
  completedDate: string;
  description: string;
  results: string[];
  testimonial: string;
  rating: number;
  beforeImage: string;
  afterImage: string;
  featured: boolean;
}

export function SuccessStories() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const stories: SuccessStory[] = [
    {
      id: '1',
      title: 'From 5 to 15 Employees: How ABC Construction Tripled Their Business',
      contractor: 'ABC Construction',
      contractorLocation: 'Austin, TX',
      homeowner: 'Sarah M.',
      category: 'Business Growth',
      projectValue: 0,
      projectDuration: '2 years',
      completedDate: '2025-01-15',
      description: 'John Martinez started with just 5 employees and used FairTradeWorker to grow his business to 15 employees, completing over 200 projects in two years.',
      results: [
        'Tripled revenue from $500K to $1.5M annually',
        'Grew team from 5 to 15 employees',
        'Completed 200+ projects with 4.9 average rating',
        'Expanded service area to 3 counties',
      ],
      testimonial: 'FairTradeWorker changed everything for us. The zero-fee model meant we could reinvest every dollar back into growing our business. The platform connected us with quality clients and helped us scale faster than we ever imagined.',
      rating: 5,
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      featured: true,
    },
    {
      id: '2',
      title: '$2M in Completed Projects: Premium Builders Success Story',
      contractor: 'Premium Builders',
      contractorLocation: 'Houston, TX',
      homeowner: 'Multiple Clients',
      category: 'Revenue Growth',
      projectValue: 2000000,
      projectDuration: '18 months',
      completedDate: '2025-01-10',
      description: 'Premium Builders achieved $2M in completed projects through FairTradeWorker, maintaining a 4.9-star rating across all projects.',
      results: [
        '$2M in completed project value',
        '150+ successful projects',
        '4.9 average customer rating',
        'Zero platform fees = 100% earnings retention',
      ],
      testimonial: 'Keeping 100% of our earnings has been a game-changer. We\'ve been able to invest in better equipment, hire more skilled workers, and provide better service to our clients.',
      rating: 5,
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      featured: true,
    },
    {
      id: '3',
      title: 'First 300 Territory Operator: Building a Network Across Texas',
      contractor: 'Texas Territory Network',
      contractorLocation: 'Dallas, TX',
      homeowner: 'N/A',
      category: 'Territory Operator',
      projectValue: 0,
      projectDuration: '1 year',
      completedDate: '2025-01-08',
      description: 'As one of the First 300 territory operators, this operator built a network of 50+ contractors across multiple Texas counties, all while paying zero recurring fees.',
      results: [
        '50+ contractors in network',
        '5 territories claimed (all FREE)',
        '500+ exclusive leads generated',
        'Zero recurring fees paid',
      ],
      testimonial: 'Being part of the First 300 program meant we could build our network without worrying about monthly fees. We focused on recruiting quality contractors and the platform delivered quality leads.',
      rating: 5,
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      featured: false,
    },
    {
      id: '4',
      title: 'Homeowner Success: Dream Kitchen Remodel Completed On Time and Budget',
      contractor: 'Luxury Kitchen Design',
      contractorLocation: 'San Antonio, TX',
      homeowner: 'Michael & Jennifer R.',
      category: 'Homeowner',
      projectValue: 45000,
      projectDuration: '6 weeks',
      completedDate: '2025-01-05',
      description: 'A complete kitchen remodel that came in on time and under budget, exceeding the homeowners\' expectations.',
      results: [
        'Completed 2 days ahead of schedule',
        'Came in $3,000 under budget',
        'Exceeded quality expectations',
        'Perfect 5-star rating',
      ],
      testimonial: 'We were nervous about such a big project, but our contractor was amazing. The platform made it easy to compare bids and choose the right professional. The work was flawless!',
      rating: 5,
      beforeImage: '/hero-background.png',
      afterImage: '/hero-background.png',
      featured: false,
    },
  ];

  const categories = ['all', 'Business Growth', 'Revenue Growth', 'Territory Operator', 'Homeowner'];

  const filteredStories = selectedCategory === 'all'
    ? stories
    : stories.filter(story => story.category === selectedCategory);

  const featuredStories = stories.filter(s => s.featured);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-12 h-12 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Success Stories</h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
            Real stories from contractors, operators, and homeowners who have found success on FairTradeWorker
          </p>
        </div>

        {/* Featured Stories */}
        {featuredStories.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Featured Success Stories</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {featuredStories.map((story) => (
                <Card key={story.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <Badge className="bg-yellow-500">Featured</Badge>
                    <div className="flex items-center gap-1">
                      {[...Array(story.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                      ))}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{story.title}</h3>
                  <p className="text-muted-foreground mb-4">{story.description}</p>
                  <div className="space-y-2 mb-4">
                    {story.results.map((result, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>{result}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4 mt-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Quotes className="w-5 h-5 text-primary" />
                      <span className="font-semibold">Testimonial</span>
                    </div>
                    <p className="text-muted-foreground italic">"{story.testimonial}"</p>
                    <div className="flex items-center justify-between mt-4">
                      <div>
                        <p className="font-semibold">{story.contractor}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {story.contractorLocation}
                        </p>
                      </div>
                      <PushableButton size="sm" color="#008bf8">
                        Read Full Story
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </PushableButton>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* All Stories */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">All Success Stories</h2>
            <div className="flex gap-2">
              {categories.map(cat => (
                <Badge
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat === 'all' ? 'All' : cat}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStories.map((story) => (
              <Card key={story.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="outline">{story.category}</Badge>
                  <div className="flex items-center gap-1">
                    {[...Array(story.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    ))}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2">{story.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                  {story.description}
                </p>
                <div className="space-y-1 mb-4 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{story.contractor}</span>
                  </div>
                  {story.projectValue > 0 && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <CurrencyDollar className="w-4 h-4" />
                      <span>${story.projectValue.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>{story.completedDate}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <PushableButton size="sm" color="#008bf8" className="flex-1">
                    Read Story
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </PushableButton>
                  <Button variant="outline" size="icon">
                    <ShareNetwork className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Card className="p-8 mt-12 bg-primary/5 text-center">
          <Trophy className="w-16 h-16 text-primary mx-auto mb-4" weight="duotone" />
          <h2 className="text-3xl font-bold mb-4">Share Your Success Story</h2>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            Have a success story to share? We'd love to feature how FairTradeWorker has helped 
            you grow your business or complete your project.
          </p>
          <PushableButton size="lg" color="#008bf8">
            Submit Your Story
            <ArrowRight className="w-4 h-4 ml-2" />
          </PushableButton>
        </Card>
      </div>
    </div>
  );
}
