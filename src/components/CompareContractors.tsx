import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Star,
  CheckCircle,
  X,
  MapPin,
  Clock,
  CurrencyDollar,
  ShieldCheck,
  Hammer,
  Plus,
  Trash
} from '@phosphor-icons/react';
import { Card } from '@/components/ui/card';
import { PushableButton } from '@/components/PushableButton';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Contractor {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  completedJobs: number;
  specialties: string[];
  location: string;
  responseTime: string;
  verified: boolean;
  insurance: boolean;
  license: boolean;
  averageBid: number;
  availability: 'available' | 'busy' | 'unavailable';
}

export function CompareContractors() {
  const [selectedContractors, setSelectedContractors] = useState<Contractor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const sampleContractors: Contractor[] = [
    {
      id: '1',
      name: 'ABC Construction',
      rating: 4.8,
      reviews: 127,
      completedJobs: 234,
      specialties: ['Roofing', 'Siding', 'Windows'],
      location: 'Austin, TX',
      responseTime: '< 2 hours',
      verified: true,
      insurance: true,
      license: true,
      averageBid: 8500,
      availability: 'available',
    },
    {
      id: '2',
      name: 'XYZ Home Services',
      rating: 4.6,
      reviews: 89,
      completedJobs: 156,
      specialties: ['Plumbing', 'Electrical', 'HVAC'],
      location: 'Dallas, TX',
      responseTime: '< 4 hours',
      verified: true,
      insurance: true,
      license: true,
      averageBid: 6200,
      availability: 'available',
    },
    {
      id: '3',
      name: 'Premium Builders',
      rating: 4.9,
      reviews: 203,
      completedJobs: 412,
      specialties: ['General Contracting', 'Remodeling', 'Additions'],
      location: 'Houston, TX',
      responseTime: '< 1 hour',
      verified: true,
      insurance: true,
      license: true,
      averageBid: 12500,
      availability: 'busy',
    },
  ];

  const addContractor = (contractor: Contractor) => {
    if (selectedContractors.length < 4 && !selectedContractors.find(c => c.id === contractor.id)) {
      setSelectedContractors([...selectedContractors, contractor]);
    }
  };

  const removeContractor = (id: string) => {
    setSelectedContractors(selectedContractors.filter(c => c.id !== id));
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'bg-green-100 text-green-700';
      case 'busy':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Compare Contractors</h1>
          <p className="text-muted-foreground">
            Compare up to 4 contractors side-by-side to make the best decision
          </p>
        </div>

        {/* Search */}
        <Card className="p-6 mb-6">
          <div className="flex gap-4">
            <Input
              placeholder="Search contractors by name, specialty, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <PushableButton color="#008bf8">
              Search
            </PushableButton>
          </div>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Available Contractors */}
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-bold mb-4">Available Contractors</h2>
            <div className="space-y-4">
              {sampleContractors
                .filter(c => !selectedContractors.find(sc => sc.id === c.id))
                .map((contractor) => (
                  <Card key={contractor.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-lg">{contractor.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold">{contractor.rating}</span>
                          <span className="text-sm text-muted-foreground">
                            ({contractor.reviews} reviews)
                          </span>
                        </div>
                      </div>
                      {selectedContractors.length < 4 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => addContractor(contractor)}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        {contractor.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <Hammer className="w-4 h-4 text-muted-foreground" />
                        {contractor.specialties.join(', ')}
                      </div>
                      <div className="flex items-center gap-2">
                        <CurrencyDollar className="w-4 h-4 text-muted-foreground" />
                        Avg: ${contractor.averageBid.toLocaleString()}
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </div>

          {/* Comparison Table */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Comparison</h2>
              {selectedContractors.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setSelectedContractors([])}
                >
                  Clear All
                </Button>
              )}
            </div>

            {selectedContractors.length === 0 ? (
              <Card className="p-12 text-center">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No Contractors Selected</h3>
                <p className="text-muted-foreground">
                  Add contractors from the list to compare them side-by-side
                </p>
              </Card>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-bold">Criteria</th>
                      {selectedContractors.map((contractor) => (
                        <th key={contractor.id} className="text-center p-4 font-bold min-w-[200px]">
                          <div className="flex items-center justify-between">
                            <span>{contractor.name}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeContractor(contractor.id)}
                            >
                              <Trash className="w-4 h-4" />
                            </Button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Rating</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                            <span className="font-bold">{contractor.rating}</span>
                            <span className="text-sm text-muted-foreground">
                              ({contractor.reviews})
                            </span>
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Completed Jobs</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          {contractor.completedJobs}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Location</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            {contractor.location}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Response Time</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            {contractor.responseTime}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Average Bid</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center font-bold">
                          ${contractor.averageBid.toLocaleString()}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Verified</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          {contractor.verified ? (
                            <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-6 h-6 text-red-500 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Insurance</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          {contractor.insurance ? (
                            <ShieldCheck className="w-6 h-6 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-6 h-6 text-red-500 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Licensed</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          {contractor.license ? (
                            <CheckCircle className="w-6 h-6 text-green-500 mx-auto" />
                          ) : (
                            <X className="w-6 h-6 text-red-500 mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-semibold">Availability</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4 text-center">
                          <Badge className={getAvailabilityColor(contractor.availability)}>
                            {contractor.availability}
                          </Badge>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold">Specialties</td>
                      {selectedContractors.map((contractor) => (
                        <td key={contractor.id} className="p-4">
                          <div className="flex flex-wrap gap-2 justify-center">
                            {contractor.specialties.map((specialty) => (
                              <Badge key={specialty} variant="outline">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
