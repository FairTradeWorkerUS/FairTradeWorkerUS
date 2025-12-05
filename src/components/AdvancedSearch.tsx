import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MagnifyingGlass,
  Sliders,
  MapPin,
  Star,
  CurrencyDollar,
  Clock,
  CheckCircle,
  X,
  SlidersHorizontal,
  SortAscending,
  GridFour,
  List,
  Sparkle
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Slider } from '@/components/ui/slider';
// import { Checkbox } from '@/components/ui/checkbox';

interface SearchResult {
  id: string;
  type: 'job' | 'contractor' | 'project' | 'service';
  title: string;
  description: string;
  location: string;
  rating?: number;
  price?: number;
  date?: string;
  category: string;
  tags: string[];
  verified?: boolean;
}

export function AdvancedSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'job' | 'contractor' | 'project' | 'service'>('all');
  const [location, setLocation] = useState('');
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const [results, setResults] = useState<SearchResult[]>([
    {
      id: '1',
      type: 'job',
      title: 'Kitchen Remodel Needed',
      description: 'Complete kitchen renovation including cabinets, countertops, and appliances',
      location: 'Austin, TX',
      price: 45000,
      date: '2025-01-20',
      category: 'Kitchen Remodel',
      tags: ['kitchen', 'remodel', 'renovation'],
    },
    {
      id: '2',
      type: 'contractor',
      title: 'ABC Construction',
      description: 'Experienced contractor specializing in residential renovations',
      location: 'Austin, TX',
      rating: 4.9,
      category: 'General Contracting',
      tags: ['contractor', 'licensed', 'insured'],
      verified: true,
    },
    {
      id: '3',
      type: 'project',
      title: 'Modern Kitchen Transformation',
      description: 'Before and after photos of a complete kitchen remodel',
      location: 'Dallas, TX',
      category: 'Kitchen Remodel',
      tags: ['kitchen', 'before-after', 'modern'],
    },
    {
      id: '4',
      type: 'service',
      title: 'Kitchen Remodeling Service',
      description: 'Professional kitchen remodeling with design consultation',
      location: 'Houston, TX',
      price: 35000,
      category: 'Kitchen Remodel',
      tags: ['kitchen', 'service', 'design'],
    },
  ]);

  const categories = [
    'All Categories',
    'Kitchen Remodel',
    'Bathroom Renovation',
    'Roofing',
    'Electrical',
    'Plumbing',
    'HVAC',
    'Flooring',
    'Painting',
  ];

  const filteredResults = results.filter(result => {
    const matchesQuery = result.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         result.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = searchType === 'all' || result.type === searchType;
    const matchesLocation = !location || result.location.toLowerCase().includes(location.toLowerCase());
    const matchesPrice = !result.price || (result.price >= priceRange[0] && result.price <= priceRange[1]);
    const matchesRating = !result.rating || result.rating >= minRating;
    return matchesQuery && matchesType && matchesLocation && matchesPrice && matchesRating;
  });

  const sortedResults = [...filteredResults].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return (a.price || 0) - (b.price || 0);
      case 'price-high':
        return (b.price || 0) - (a.price || 0);
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'date':
        return new Date(b.date || '').getTime() - new Date(a.date || '').getTime();
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <MagnifyingGlass className="w-10 h-10 text-primary" weight="duotone" />
            <h1 className="text-4xl font-bold">Advanced Search</h1>
          </div>
          <p className="text-muted-foreground">
            Find jobs, contractors, projects, and services with powerful search filters
          </p>
        </div>

        {/* Search Bar */}
        <Card className="p-6 mb-6">
          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search for jobs, contractors, projects, or services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 text-lg h-14"
              />
            </div>
            <PushableButton size="lg" color="#008bf8" className="px-8">
              <MagnifyingGlass className="w-5 h-5 mr-2" />
              Search
            </PushableButton>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-4">
            <Select value={searchType} onValueChange={(v: any) => setSearchType(v)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="job">Jobs</SelectItem>
                <SelectItem value="contractor">Contractors</SelectItem>
                <SelectItem value="project">Projects</SelectItem>
                <SelectItem value="service">Services</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-48"
            />
            <Button
              variant={showFilters ? 'default' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Sliders className="w-4 h-4 mr-2" />
              Filters
            </Button>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevance</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="date">Newest First</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-1 ml-auto">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <GridFour className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="mt-4 pt-4 border-t space-y-4"
            >
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label>Price Range</Label>
                  <div className="space-y-2 mt-2">
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={priceRange[0]}
                        onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                        className="w-24"
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={priceRange[1]}
                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 100000])}
                        className="w-24"
                      />
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>${priceRange[0].toLocaleString()}</span>
                      <span>${priceRange[1].toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <Label>Minimum Rating</Label>
                  <Select value={minRating.toString()} onValueChange={(v) => setMinRating(parseFloat(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Any Rating</SelectItem>
                      <SelectItem value="3">3+ Stars</SelectItem>
                      <SelectItem value="4">4+ Stars</SelectItem>
                      <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Category</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          )}
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-muted-foreground">
            Found <strong>{sortedResults.length}</strong> {sortedResults.length === 1 ? 'result' : 'results'}
          </p>
        </div>

        {/* Results */}
        {viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedResults.map((result) => (
              <Card key={result.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="outline">{result.type}</Badge>
                  {result.verified && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                </div>
                <h3 className="text-xl font-bold mb-2">{result.title}</h3>
                <p className="text-muted-foreground mb-4 line-clamp-2">{result.description}</p>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {result.location}
                  </div>
                  {result.rating && (
                    <div className="flex items-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{result.rating}</span>
                    </div>
                  )}
                  {result.price && (
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyDollar className="w-4 h-4" />
                      <span className="font-semibold">${result.price.toLocaleString()}</span>
                    </div>
                  )}
                  {result.date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {new Date(result.date).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {result.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <PushableButton size="sm" color="#008bf8" className="w-full">
                  View Details
                </PushableButton>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {sortedResults.map((result) => (
              <Card key={result.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="flex items-start gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-2xl font-bold">{result.title}</h3>
                      <Badge variant="outline">{result.type}</Badge>
                      {result.verified && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <p className="text-muted-foreground mb-4">{result.description}</p>
                    <div className="flex items-center gap-6 text-sm mb-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        {result.location}
                      </div>
                      {result.rating && (
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold">{result.rating}</span>
                        </div>
                      )}
                      {result.price && (
                        <div className="flex items-center gap-2">
                          <CurrencyDollar className="w-4 h-4" />
                          <span className="font-semibold">${result.price.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.tags.map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <PushableButton size="lg" color="#008bf8">
                    View Details
                  </PushableButton>
                </div>
              </Card>
            ))}
          </div>
        )}

        {sortedResults.length === 0 && (
          <Card className="p-12 text-center">
            <MagnifyingGlass className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground text-lg mb-2">No results found</p>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or filters
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
