import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Star,
  Quotes,
  SlidersHorizontal,
  CheckCircle,
  User,
  Calendar,
  ThumbsUp,
  Flag,
  ShareNetwork,
  TrendUp,
  Medal,
  ShieldCheck,
  MagnifyingGlass
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Review {
  id: string;
  contractorName: string;
  contractorId: string;
  homeownerName: string;
  homeownerVerified: boolean;
  rating: number;
  categoryRatings: {
    quality: number;
    professionalism: number;
    communication: number;
    timeliness: number;
    cleanliness: number;
  };
  reviewText: string;
  projectType: string;
  projectValue: number;
  date: string;
  helpful: number;
  verified: boolean;
  response?: {
    contractorName: string;
    text: string;
    date: string;
  };
  images?: string[];
}

interface Testimonial {
  id: string;
  name: string;
  role: 'contractor' | 'homeowner' | 'operator';
  location: string;
  rating: number;
  text: string;
  image?: string;
  verified: boolean;
  featured: boolean;
}

export function ReviewsTestimonials() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedContractor, setSelectedContractor] = useState<string | null>(null);

  const reviews: Review[] = [
    {
      id: '1',
      contractorName: 'ABC Construction',
      contractorId: 'contractor-1',
      homeownerName: 'Sarah M.',
      homeownerVerified: true,
      rating: 5,
      categoryRatings: {
        quality: 5,
        professionalism: 5,
        communication: 5,
        timeliness: 5,
        cleanliness: 5,
      },
      reviewText: 'Absolutely outstanding work! ABC Construction completed our kitchen remodel ahead of schedule and the quality exceeded our expectations. The team was professional, communicative, and left the workspace spotless every day. Highly recommend!',
      projectType: 'Kitchen Remodel',
      projectValue: 45000,
      date: '2025-01-15',
      helpful: 23,
      verified: true,
      response: {
        contractorName: 'ABC Construction',
        text: 'Thank you so much, Sarah! It was a pleasure working with you. We\'re thrilled you love your new kitchen!',
        date: '2025-01-16',
      },
    },
    {
      id: '2',
      contractorName: 'Premium Roofing',
      contractorId: 'contractor-2',
      homeownerName: 'Michael R.',
      homeownerVerified: true,
      rating: 5,
      categoryRatings: {
        quality: 5,
        professionalism: 5,
        communication: 4,
        timeliness: 5,
        cleanliness: 5,
      },
      reviewText: 'Great experience from start to finish. The roof replacement was done quickly and professionally. The crew was respectful of our property and cleaned up perfectly.',
      projectType: 'Roof Replacement',
      projectValue: 12000,
      date: '2025-01-12',
      helpful: 18,
      verified: true,
    },
    {
      id: '3',
      contractorName: 'Luxury Builders',
      contractorId: 'contractor-3',
      homeownerName: 'Jennifer L.',
      homeownerVerified: true,
      rating: 4,
      categoryRatings: {
        quality: 4,
        professionalism: 5,
        communication: 4,
        timeliness: 4,
        cleanliness: 4,
      },
      reviewText: 'Very satisfied with the bathroom renovation. The work quality was good and the team was professional. Minor delays but overall a positive experience.',
      projectType: 'Bathroom Renovation',
      projectValue: 28000,
      date: '2025-01-10',
      helpful: 12,
      verified: true,
    },
  ];

  const testimonials: Testimonial[] = [
    {
      id: '1',
      name: 'John Martinez',
      role: 'contractor',
      location: 'Austin, TX',
      rating: 5,
      text: 'FairTradeWorker has transformed my business. Keeping 100% of my earnings means I can invest in better equipment and hire more skilled workers. The platform connects me with quality clients who value professional work.',
      verified: true,
      featured: true,
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      role: 'homeowner',
      location: 'Dallas, TX',
      rating: 5,
      text: 'As a homeowner, I love how easy it is to find qualified contractors. The verification system gives me confidence, and the zero-fee model means contractors can offer better prices. Win-win!',
      verified: true,
      featured: true,
    },
    {
      id: '3',
      name: 'David Wilson',
      role: 'operator',
      location: 'Houston, TX',
      rating: 5,
      text: 'Being part of the First 300 program was a game-changer. Building my network without monthly fees allowed me to focus on quality over quantity. The exclusive leads are fantastic!',
      verified: true,
      featured: false,
    },
  ];

  const contractors = [
    { id: 'contractor-1', name: 'ABC Construction', averageRating: 4.9, reviewCount: 127 },
    { id: 'contractor-2', name: 'Premium Roofing', averageRating: 4.8, reviewCount: 89 },
    { id: 'contractor-3', name: 'Luxury Builders', averageRating: 4.7, reviewCount: 156 },
  ];

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = review.reviewText.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.contractorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRating = filterRating === 'all' || review.rating.toString() === filterRating;
    const matchesType = filterType === 'all' || review.projectType === filterType;
    const matchesContractor = !selectedContractor || review.contractorId === selectedContractor;
    return matchesSearch && matchesRating && matchesType && matchesContractor;
  });

  const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(r => r.rating === rating).length,
    percentage: (reviews.filter(r => r.rating === rating).length / reviews.length) * 100,
  }));

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Star className="w-12 h-12 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Reviews & Testimonials</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Real feedback from contractors, homeowners, and operators using FairTradeWorker
          </p>
        </div>

        <Tabs defaultValue="reviews" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="testimonials">Testimonials</TabsTrigger>
          </TabsList>

          {/* Reviews Tab */}
          <TabsContent value="reviews">
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Filters Sidebar */}
              <div className="lg:col-span-1 space-y-6">
                {/* Overall Stats */}
                <Card className="p-6">
                  <div className="text-center mb-4">
                    <div className="text-5xl font-bold mb-2">{averageRating.toFixed(1)}</div>
                    <div className="flex items-center justify-center gap-1 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-6 h-6 ${
                            i < Math.round(averageRating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Based on {reviews.length} reviews
                    </p>
                  </div>

                  {/* Rating Distribution */}
                  <div className="space-y-2 mt-6">
                    {ratingDistribution.map((dist) => (
                      <div key={dist.rating} className="flex items-center gap-2">
                        <span className="text-sm w-4">{dist.rating}</span>
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <div className="flex-1 bg-muted rounded-full h-2">
                          <div
                            className="bg-yellow-500 h-2 rounded-full"
                            style={{ width: `${dist.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-8">
                          {dist.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Filters */}
                <Card className="p-6">
                  <h3 className="font-bold mb-4">Filters</h3>
                  <div className="space-y-4">
                    <div>
                      <Label>Rating</Label>
                      <Select value={filterRating} onValueChange={setFilterRating}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Ratings</SelectItem>
                          <SelectItem value="5">5 Stars</SelectItem>
                          <SelectItem value="4">4 Stars</SelectItem>
                          <SelectItem value="3">3 Stars</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Project Type</Label>
                      <Select value={filterType} onValueChange={setFilterType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="Kitchen Remodel">Kitchen Remodel</SelectItem>
                          <SelectItem value="Roof Replacement">Roof Replacement</SelectItem>
                          <SelectItem value="Bathroom Renovation">Bathroom Renovation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Contractor</Label>
                      <Select value={selectedContractor || 'all'} onValueChange={(v) => setSelectedContractor(v === 'all' ? null : v)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Contractors</SelectItem>
                          {contractors.map(contractor => (
                            <SelectItem key={contractor.id} value={contractor.id}>
                              {contractor.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Reviews List */}
              <div className="lg:col-span-3">
                {/* Search */}
                <div className="relative mb-6">
                  <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search reviews..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="space-y-4">
                  {filteredReviews.map((review) => (
                    <Card key={review.id} className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarFallback>{review.homeownerName[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{review.homeownerName}</span>
                              {review.homeownerVerified && (
                                <CheckCircle className="w-4 h-4 text-green-500" />
                              )}
                              {review.verified && (
                                <Badge className="bg-green-500 text-xs">
                                  <ShieldCheck className="w-3 h-3 mr-1" />
                                  Verified
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? 'text-yellow-500 fill-yellow-500'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {review.projectType} • ${review.projectValue.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {new Date(review.date).toLocaleDateString()}
                        </div>
                      </div>

                      <p className="text-muted-foreground mb-4">{review.reviewText}</p>

                      {/* Category Ratings */}
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4 p-4 bg-muted/50 rounded-lg">
                        {Object.entries(review.categoryRatings).map(([category, rating]) => (
                          <div key={category}>
                            <div className="text-xs text-muted-foreground mb-1 capitalize">
                              {category}
                            </div>
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rating
                                      ? 'text-yellow-500 fill-yellow-500'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Contractor Response */}
                      {review.response && (
                        <div className="p-4 bg-primary/5 rounded-lg mb-4 border-l-4 border-primary">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold">{review.response.contractorName}</span>
                            <Badge variant="outline" className="text-xs">Contractor Response</Badge>
                          </div>
                          <p className="text-muted-foreground text-sm">{review.response.text}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {new Date(review.response.date).toLocaleDateString()}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" size="sm">
                            <ThumbsUp className="w-4 h-4 mr-2" />
                            Helpful ({review.helpful})
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ShareNetwork className="w-4 h-4 mr-2" />
                            Share
                          </Button>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Flag className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Testimonials Tab */}
          <TabsContent value="testimonials">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((testimonial) => (
                <Card
                  key={testimonial.id}
                  className={`p-6 ${testimonial.featured ? 'border-2 border-primary bg-primary/5' : ''}`}
                >
                  {testimonial.featured && (
                    <Badge className="mb-4 bg-primary">
                      <Medal className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback>{testimonial.name[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{testimonial.name}</span>
                        {testimonial.verified && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {testimonial.role} • {testimonial.location}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < testimonial.rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="relative">
                    <Quotes className="w-8 h-8 text-primary/20 absolute -top-2 -left-2" weight="fill" />
                    <p className="text-muted-foreground italic relative z-10">
                      {testimonial.text}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
