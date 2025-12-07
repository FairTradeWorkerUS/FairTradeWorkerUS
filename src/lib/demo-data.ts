import type { User, Job, ContractorProfile, HomeownerProfile } from './types';
import { dataStore } from './store';

export async function initializeDemoData(): Promise<void> {
  const users = await dataStore.getUsers();
  
  if (users.length > 0) {
    return;
  }

  const demoContractor: User = {
    id: 'contractor-1',
    role: 'contractor',
    email: 'mike@construction.com',
    name: 'Mike Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike&backgroundColor=b6e3f4',
    phone: '(555) 123-4567',
    createdAt: new Date('2023-01-15'),
    contractorProfile: {
      userId: 'contractor-1',
      contractorType: 'general_contractor',
      rating: 92,
      completedJobs: 47,
      skills: ['Roofing', 'Siding', 'Gutters', 'Waterproofing'],
      specialties: ['Residential Roofing', 'Commercial Roofing'],
      serviceRadius: 25,
      location: {
        lat: 40.7128,
        lng: -74.0060,
        address: 'New York, NY'
      },
      hourlyRate: 85,
      availability: 'available',
      verified: true,
      licenses: [
        {
          type: 'General Contractor',
          number: 'GC-123456',
          state: 'NY',
          expiryDate: new Date('2025-12-31'),
          verified: true
        }
      ],
      insurance: {
        provider: 'State Farm',
        policyNumber: 'SF-789012',
        expiryDate: new Date('2025-06-30'),
        coverageAmount: 2000000,
        verified: true
      }
    }
  };

  const demoContractor2: User = {
    id: 'contractor-2',
    role: 'contractor',
    email: 'sarah@renovations.com',
    name: 'Sarah Martinez',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=ffd5dc',
    phone: '(555) 234-5678',
    createdAt: new Date('2023-03-20'),
    contractorProfile: {
      userId: 'contractor-2',
      contractorType: 'subcontractor',
      rating: 88,
      completedJobs: 32,
      skills: ['Roofing', 'Painting', 'General Repairs'],
      specialties: ['Roof Repair', 'Exterior Painting'],
      serviceRadius: 20,
      location: {
        lat: 40.7300,
        lng: -74.0100,
        address: 'New York, NY'
      },
      hourlyRate: 75,
      availability: 'available',
      verified: true,
      licenses: [
        {
          type: 'Home Improvement',
          number: 'HI-654321',
          state: 'NY',
          expiryDate: new Date('2025-09-30'),
          verified: true
        }
      ],
      insurance: {
        provider: 'Allstate',
        policyNumber: 'AS-345678',
        expiryDate: new Date('2025-03-31'),
        coverageAmount: 1000000,
        verified: true
      }
    }
  };

  const demoHomeowner: User = {
    id: 'homeowner-1',
    role: 'homeowner',
    email: 'john@email.com',
    name: 'John Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John&backgroundColor=c0aede',
    phone: '(555) 987-6543',
    createdAt: new Date('2023-06-10'),
    homeownerProfile: {
      userId: 'homeowner-1',
      savedAddresses: [
        {
          street: '123 Main Street',
          city: 'Brooklyn',
          state: 'NY',
          zip: '11201',
          lat: 40.6782,
          lng: -73.9442
        }
      ],
      completedProjects: 3,
      loyaltyPoints: 150
    }
  };

  const demoContractor3: User = {
    id: 'contractor-3',
    role: 'contractor',
    email: 'david@roofpros.com',
    name: 'David Chen',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David&backgroundColor=ffdfbf',
    phone: '(555) 345-6789',
    createdAt: new Date('2022-11-05'),
    contractorProfile: {
      userId: 'contractor-3',
      contractorType: 'general_contractor',
      rating: 96,
      completedJobs: 89,
      skills: ['Roofing', 'Waterproofing', 'Structural Repair', 'Storm Damage'],
      specialties: ['Emergency Repairs', 'Storm Damage'],
      serviceRadius: 30,
      location: {
        lat: 40.7589,
        lng: -73.9851,
        address: 'Manhattan, NY'
      },
      hourlyRate: 95,
      availability: 'available',
      verified: true,
      licenses: [
        {
          type: 'Master Roofer',
          number: 'MR-987654',
          state: 'NY',
          expiryDate: new Date('2026-03-31'),
          verified: true
        }
      ],
      insurance: {
        provider: 'Liberty Mutual',
        policyNumber: 'LM-123789',
        expiryDate: new Date('2025-08-31'),
        coverageAmount: 3000000,
        verified: true
      }
    }
  };

  const demoContractor4: User = {
    id: 'contractor-4',
    role: 'contractor',
    email: 'emma@homefixers.com',
    name: 'Emma Rodriguez',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma&backgroundColor=d1d4f9',
    phone: '(555) 456-7890',
    createdAt: new Date('2023-05-12'),
    contractorProfile: {
      userId: 'contractor-4',
      contractorType: 'subcontractor',
      rating: 78,
      completedJobs: 23,
      skills: ['Roofing', 'Gutter Installation', 'Minor Repairs'],
      specialties: ['Gutter Systems'],
      serviceRadius: 15,
      location: {
        lat: 40.7489,
        lng: -73.9680,
        address: 'Queens, NY'
      },
      hourlyRate: 65,
      availability: 'busy',
      verified: false,
      licenses: [
        {
          type: 'Home Improvement',
          number: 'HI-567890',
          state: 'NY',
          expiryDate: new Date('2025-04-30'),
          verified: true
        }
      ],
      insurance: {
        provider: 'Progressive',
        policyNumber: 'PR-789456',
        expiryDate: new Date('2025-02-28'),
        coverageAmount: 500000,
        verified: true
      }
    }
  };

  const demoSubcontractor: User = {
    id: 'subcontractor-1',
    role: 'subcontractor',
    email: 'alex@subcontractor.com',
    name: 'Alex Thompson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex&backgroundColor=b6e3f4',
    phone: '(555) 567-8901',
    createdAt: new Date('2023-04-15'),
    contractorProfile: {
      userId: 'subcontractor-1',
      contractorType: 'subcontractor',
      rating: 85,
      completedJobs: 28,
      skills: ['Roofing', 'Gutter Installation', 'Minor Repairs', 'Painting'],
      specialties: ['Gutter Systems', 'Roof Repairs'],
      serviceRadius: 15,
      location: {
        lat: 40.7489,
        lng: -73.9680,
        address: 'Queens, NY'
      },
      hourlyRate: 65,
      availability: 'available',
      verified: true,
      licenses: [
        {
          type: 'Home Improvement',
          number: 'HI-111222',
          state: 'NY',
          expiryDate: new Date('2025-12-31'),
          verified: true
        }
      ],
      insurance: {
        provider: 'State Farm',
        policyNumber: 'SF-333444',
        expiryDate: new Date('2025-06-30'),
        coverageAmount: 1000000,
        verified: true
      }
    }
  };

  await dataStore.saveUser(demoContractor);
  await dataStore.saveUser(demoContractor2);
  await dataStore.saveUser(demoHomeowner);
  await dataStore.saveUser(demoContractor3);
  await dataStore.saveUser(demoContractor4);
  await dataStore.saveUser(demoSubcontractor);

  // Demo jobs with real video thumbnails
  const demoJobs: Job[] = [
    {
      id: 'job-1',
      title: 'Roof Leak Repair Needed',
      description: 'Water stains appearing on ceiling after recent storms. Need professional assessment and repair.',
      status: 'posted',
      homeownerId: 'homeowner-1',
      address: {
        street: '123 Main Street',
        city: 'Brooklyn',
        state: 'NY',
        zip: '11201',
        lat: 40.6782,
        lng: -73.9442
      },
      urgency: 'urgent',
      videoUrl: 'https://videos.pexels.com/video-files/6468680/6468680-uhd_2732_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/6468680/pexels-photo-6468680.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 800, max: 1500 },
      laborHours: 8,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [],
      messages: [],
      milestones: []
    },
    {
      id: 'job-2',
      title: 'Kitchen Cabinet Installation',
      description: 'Need new kitchen cabinets installed. Existing cabinets are outdated and need replacement.',
      status: 'bidding',
      homeownerId: 'homeowner-1',
      address: {
        street: '456 Oak Avenue',
        city: 'Manhattan',
        state: 'NY',
        zip: '10001',
        lat: 40.7589,
        lng: -73.9851
      },
      urgency: 'normal',
      videoUrl: 'https://videos.pexels.com/video-files/3195394/3195394-uhd_2560_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/3195394/pexels-photo-3195394.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 5000, max: 12000 },
      laborHours: 40,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [{ id: 'bid-1', jobId: 'job-2', contractorId: 'contractor-1', contractor: { name: 'Mike Johnson', rating: 92, completedJobs: 47, hourlyRate: 85 }, amount: 8500, timeline: { start: new Date(), end: new Date() }, message: 'Can start next week', status: 'pending', createdAt: new Date() }],
      messages: [],
      milestones: []
    },
    {
      id: 'job-3',
      title: 'Bathroom Tile Replacement',
      description: 'Bathroom tiles are cracked and need replacement. Looking for quality tile work.',
      status: 'posted',
      homeownerId: 'homeowner-1',
      address: {
        street: '789 Pine Street',
        city: 'Queens',
        state: 'NY',
        zip: '11101',
        lat: 40.7489,
        lng: -73.9680
      },
      urgency: 'normal',
      videoUrl: 'https://videos.pexels.com/video-files/3195396/3195396-uhd_2560_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/3195396/pexels-photo-3195396.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 3000, max: 6000 },
      laborHours: 24,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [],
      messages: [],
      milestones: []
    },
    {
      id: 'job-4',
      title: 'Emergency Plumbing - Burst Pipe',
      description: 'Burst pipe in basement causing flooding. Need immediate repair.',
      status: 'posted',
      homeownerId: 'homeowner-1',
      address: {
        street: '321 Elm Drive',
        city: 'Bronx',
        state: 'NY',
        zip: '10451',
        lat: 40.8448,
        lng: -73.8648
      },
      urgency: 'emergency',
      videoUrl: 'https://videos.pexels.com/video-files/3045163/3045163-uhd_2560_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/3045163/pexels-photo-3045163.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 500, max: 2500 },
      laborHours: 4,
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [],
      messages: [],
      milestones: []
    },
    {
      id: 'job-5',
      title: 'Deck Construction',
      description: 'Build new 400 sq ft composite deck with stairs and railing.',
      status: 'bidding',
      homeownerId: 'homeowner-1',
      address: {
        street: '654 Maple Lane',
        city: 'Staten Island',
        state: 'NY',
        zip: '10301',
        lat: 40.6415,
        lng: -74.0776
      },
      urgency: 'normal',
      videoUrl: 'https://videos.pexels.com/video-files/3044474/3044474-uhd_2560_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/3044474/pexels-photo-3044474.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 12000, max: 18000 },
      laborHours: 60,
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [{ id: 'bid-2', jobId: 'job-5', contractorId: 'contractor-3', contractor: { name: 'David Chen', rating: 96, completedJobs: 89, hourlyRate: 95 }, amount: 15000, timeline: { start: new Date(), end: new Date() }, message: 'Experienced deck builder', status: 'pending', createdAt: new Date() }],
      messages: [],
      milestones: []
    },
    {
      id: 'job-6',
      title: 'HVAC System Installation',
      description: 'New central air conditioning system installation for 3,000 sq ft home.',
      status: 'posted',
      homeownerId: 'homeowner-1',
      address: {
        street: '987 Cedar Road',
        city: 'Brooklyn',
        state: 'NY',
        zip: '11215',
        lat: 40.6700,
        lng: -73.9800
      },
      urgency: 'urgent',
      videoUrl: 'https://videos.pexels.com/video-files/3045164/3045164-uhd_2560_1440_25fps.mp4',
      thumbnailUrl: 'https://images.pexels.com/photos/3045164/pexels-photo-3045164.jpeg?auto=compress&cs=tinysrgb&w=800',
      estimatedCost: { min: 5000, max: 9000 },
      laborHours: 16,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      updatedAt: new Date(),
      bids: [],
      messages: [],
      milestones: []
    }
  ];

  for (const job of demoJobs) {
    await dataStore.saveJob(job);
  }

  console.log('✅ Demo data initialized');
}

export async function switchUserRole(role: 'contractor' | 'homeowner'): Promise<User> {
  const users = await dataStore.getUsers();
  const user = users.find(u => u.role === role);
  
  if (!user) {
    throw new Error(`No ${role} user found`);
  }
  
  await dataStore.setCurrentUser(user);
  return user;
}
