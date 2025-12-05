import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  MagnifyingGlass,
  MapPin,
  Star,
  CheckCircle,
  ShieldCheck,
  Phone,
  Envelope,
  Calendar,
  Briefcase,
  Medal,
  SlidersHorizontal,
  GridFour,
  List,
  Clock
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Contractor {
  id: string;
  name: string;
  company: string;
  location: string;
  specialties: string[];
  rating: number;
  reviews: number;
  completedJobs: number;
  verified: boolean;
  insurance: boolean;
  licensed: boolean;
  responseTime: string;
  averageBid: number;
  availability: 'available' | 'busy' | 'unavailable';
  yearsExperience: number;
  bio: string;
  certifications: string[];
}

export function ContractorDirectory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedContractor, setSelectedContractor] = useState<Contractor | null>(null);

  const contractors: Contractor[] = [
    {
      id: '1',
      name: 'John Martinez',
      company: 'ABC Construction',
      location: 'Austin, TX',
      specialties: ['Roofing', 'Siding', 'General Contracting'],
      rating: 4.9,
      reviews: 127,
      completedJobs: 234,
      verified: true,
      insurance: true,
      licensed: true,
      responseTime: '< 2 hours',
      averageBid: 8500,
      availability: 'available',
      yearsExperience: 15,
      bio: 'Experienced contractor with 15+ years in residential and commercial construction.',
      certifications: ['General Contractor License', 'OSHA Certified'],
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      company: 'Premium Builders',
      location: 'Dallas, TX',
      specialties: ['Kitchen Remodel', 'Bathroom Renovation', 'Interior Design'],
      rating: 4.8,
      reviews: 89,
      completedJobs: 156,
      verified: true,
      insurance: true,
      licensed: true,
      responseTime: '< 4 hours',
      averageBid: 12000,
      availability: 'available',
      yearsExperience: 12,
      bio: 'Luxury home renovation specialist focused on high-end finishes and quality craftsmanship.',
      certifications: ['Interior Design Certification', 'Green Building Certified'],
    },
    {
      id: '3',
      name: 'Mike Chen',
      company: 'Electrical Experts',
      location: 'Houston, TX',
      specialties: ['Electrical', 'Smart Home Installation', 'Panel Upgrades'],
      rating: 4.9,
      reviews: 203,
      completedJobs: 412,
      verified: true,
      insurance: true,
      licensed: true,
      responseTime: '< 1 hour',
      averageBid: 3500,
      availability: 'busy',
      yearsExperience: 20,
      bio: 'Master electrician with expertise in modern smart home systems and energy-efficient solutions.',
      certifications: ['Master Electrician License', 'Smart Home Certified'],
    },
    {
      id: '4',
      name: 'David Wilson',
      company: 'Outdoor Living Pros',
      location: 'San Antonio, TX',
      specialties: ['Deck & Patio', 'Landscaping', 'Outdoor Kitchens'],
      rating: 4.7,
      reviews: 67,
      completedJobs: 98,
      verified: true,
      insurance: true,
      licensed: true,
      responseTime: '< 6 hours',
      averageBid: 9500,
      availability: 'available',
      yearsExperience: 8,
      bio: 'Specializing in outdoor living spaces and landscape design.',
      certifications: ['Landscape Design Certification'],
    },
  ];

  const specialties = [
    'all',
    'Roofing',
    'Kitchen Remodel',
    'Bathroom Renovation',
    'Electrical',
    'Plumbing',
    'HVAC',
    'General Contracting',
    'Deck & Patio',
    'Landscaping',
  ];

  const filteredContractors = contractors.filter(contractor => {
    const matchesSearch = contractor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contractor.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contractor.specialties.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLocation = filterLocation === 'all' || contractor.location.includes(filterLocation);
    const matchesSpecialty = filterSpecialty === 'all' || contractor.specialties.includes(filterSpecialty);
    const matchesRating = filterRating === 'all' || contractor.rating >= parseFloat(filterRating);
    return matchesSearch && matchesLocation && matchesSpecialty && matchesRating;
  });

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Users className="w-10 h-10 text-primary" weight="duotone" />
                <h1 className="text-4xl font-bold">Contractor Directory</h1>
              </div>
              <p className="text-muted-foreground">
                Browse verified contractors in your area
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                onClick={() => setViewMode('grid')}
              >
                <GridFour className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Search & Filters */}
          <Card className="p-4 mb-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search contractors by name, company, or specialty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="w-48">
                <Select value={filterLocation} onValueChange={setFilterLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="Location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="Austin">Austin, TX</SelectItem>
                    <SelectItem value="Dallas">Dallas, TX</SelectItem>
                    <SelectItem value="Houston">Houston, TX</SelectItem>
                    <SelectItem value="San Antonio">San Antonio, TX</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-48">
                <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    {specialties.map(spec => (
                      <SelectItem key={spec} value={spec}>
                        {spec === 'all' ? 'All Specialties' : spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-48">
                <Select value={filterRating} onValueChange={setFilterRating}>
                  <SelectTrigger>
                    <SelectValue placeholder="Min Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    <SelectItem value="4.0">4.0+ Stars</SelectItem>
                    <SelectItem value="3.5">3.5+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        </div>

        {!selectedContractor ? (
          /* Contractors Grid/List */
          viewMode === 'grid' ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredContractors.map((contractor) => (
                <Card
                  key={contractor.id}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedContractor(contractor)}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback>{contractor.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-bold">{contractor.name}</h3>
                        {contractor.verified && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{contractor.company}</p>
                      <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < Math.round(contractor.rating)
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm font-semibold ml-1">{contractor.rating}</span>
                        <span className="text-sm text-muted-foreground">
                          ({contractor.reviews})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {contractor.location}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Briefcase className="w-4 h-4" />
                      {contractor.completedJobs} jobs completed
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      {contractor.responseTime} response
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {contractor.specialties.slice(0, 2).map((specialty) => (
                      <Badge key={specialty} variant="outline" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                    {contractor.specialties.length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{contractor.specialties.length - 2} more
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Badge
                      className={
                        contractor.availability === 'available'
                          ? 'bg-green-500'
                          : contractor.availability === 'busy'
                          ? 'bg-yellow-500'
                          : 'bg-gray-500'
                      }
                    >
                      {contractor.availability}
                    </Badge>
                    <span className="text-sm font-semibold">
                      Avg: ${contractor.averageBid.toLocaleString()}
                    </span>
                  </div>

                  <PushableButton size="sm" color="#008bf8" className="w-full">
                    View Profile
                  </PushableButton>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredContractors.map((contractor) => (
                <Card
                  key={contractor.id}
                  className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setSelectedContractor(contractor)}
                >
                  <div className="flex items-start gap-6">
                    <Avatar className="w-20 h-20">
                      <AvatarFallback>{contractor.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-2xl font-bold">{contractor.name}</h3>
                        {contractor.verified && (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        )}
                        <Badge variant="outline">{contractor.company}</Badge>
                      </div>
                      <p className="text-muted-foreground mb-4">{contractor.bio}</p>
                      <div className="flex items-center gap-6 text-sm mb-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold">{contractor.rating}</span>
                          <span className="text-muted-foreground">({contractor.reviews} reviews)</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {contractor.location}
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Briefcase className="w-4 h-4" />
                          {contractor.completedJobs} jobs
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          {contractor.yearsExperience} years
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {contractor.specialties.map((specialty) => (
                          <Badge key={specialty} variant="outline">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        {contractor.licensed && (
                          <Badge className="bg-blue-500">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            Licensed
                          </Badge>
                        )}
                        {contractor.insurance && (
                          <Badge className="bg-green-500">
                            <ShieldCheck className="w-3 h-3 mr-1" />
                            Insured
                          </Badge>
                        )}
                        <Badge
                          className={
                            contractor.availability === 'available'
                              ? 'bg-green-500'
                              : 'bg-yellow-500'
                          }
                        >
                          {contractor.availability}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold mb-2">
                        ${contractor.averageBid.toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">Average Bid</p>
                      <PushableButton size="lg" color="#008bf8" className="mt-4">
                        View Profile
                      </PushableButton>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : (
          /* Contractor Detail */
          <div>
            <Button
              variant="ghost"
              onClick={() => setSelectedContractor(null)}
              className="mb-4"
            >
              ← Back to Directory
            </Button>

            <Card className="p-8">
              <div className="flex items-start gap-6 mb-6">
                <Avatar className="w-24 h-24">
                  <AvatarFallback>{selectedContractor.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-3xl font-bold">{selectedContractor.name}</h2>
                    {selectedContractor.verified && (
                      <CheckCircle className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  <p className="text-xl text-muted-foreground mb-4">{selectedContractor.company}</p>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-6 h-6 ${
                            i < Math.round(selectedContractor.rating)
                              ? 'text-yellow-500 fill-yellow-500'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-xl font-bold ml-2">{selectedContractor.rating}</span>
                      <span className="text-muted-foreground">
                        ({selectedContractor.reviews} reviews)
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    {selectedContractor.licensed && (
                      <Badge className="bg-blue-500">
                        <ShieldCheck className="w-4 h-4 mr-1" />
                        Licensed
                      </Badge>
                    )}
                    {selectedContractor.insurance && (
                      <Badge className="bg-green-500">
                        <ShieldCheck className="w-4 h-4 mr-1" />
                        Insured
                      </Badge>
                    )}
                    <Badge
                      className={
                        selectedContractor.availability === 'available'
                          ? 'bg-green-500'
                          : 'bg-yellow-500'
                      }
                    >
                      {selectedContractor.availability}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="font-bold mb-2">About</h3>
                  <p className="text-muted-foreground mb-4">{selectedContractor.bio}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedContractor.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedContractor.completedJobs} completed jobs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedContractor.yearsExperience} years of experience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span>Response time: {selectedContractor.responseTime}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold mb-2">Specialties</h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedContractor.specialties.map((specialty) => (
                      <Badge key={specialty} variant="outline" className="text-base py-2">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                  <h3 className="font-bold mb-2">Certifications</h3>
                  <div className="space-y-1">
                    {selectedContractor.certifications.map((cert, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Medal className="w-4 h-4 text-primary" />
                        <span className="text-sm">{cert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <PushableButton size="lg" color="#008bf8" className="flex-1">
                  <Envelope className="w-4 h-4 mr-2" />
                  Send Message
                </PushableButton>
                <PushableButton size="lg" color="#f3f4f6" className="border">
                  <Phone className="w-4 h-4 mr-2" />
                  Contact
                </PushableButton>
                <Button variant="outline">
                  <Briefcase className="w-4 h-4 mr-2" />
                  View Jobs
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
