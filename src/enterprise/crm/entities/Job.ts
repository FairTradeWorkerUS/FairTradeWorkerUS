// Enterprise CRM Core - Job Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type JobStatus = 
  | 'DRAFT' 
  | 'POSTED' 
  | 'BIDDING' 
  | 'AWARDED' 
  | 'IN_PROGRESS' 
  | 'COMPLETED' 
  | 'CANCELLED';

export type JobPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Job {
  id: UUID;
  accountId: UUID; // Homeowner
  contractorId?: UUID; // Assigned contractor
  title: string;
  description: string;
  category: string;
  status: JobStatus;
  priority: JobPriority;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates?: { lat: number; lng: number };
  };
  budgetRange?: {
    minCents: Cents;
    maxCents: Cents;
  };
  expectedStartDate?: Date;
  expectedEndDate?: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  bids: UUID[]; // Bid IDs
  selectedBidId?: UUID;
  warrantyPurchased?: boolean;
  warrantyTier?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}
