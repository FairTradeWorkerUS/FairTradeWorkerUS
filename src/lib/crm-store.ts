// CRM Data Store - Full persistence layer for CRM data
import { kvWrapper } from './spark-kv-wrapper';

const CRM_STORAGE_KEYS = {
  CUSTOMERS: 'crm-customers',
  DEALS: 'crm-deals',
  TASKS: 'crm-tasks',
  ACTIVITIES: 'crm-activities',
  EMAILS: 'crm-emails',
  DOCUMENTS: 'crm-documents',
  PIPELINES: 'crm-pipelines',
} as const;

export interface CRMCustomer {
  id: string;
  // Basic Information
  name: string;
  email: string;
  phone: string;
  phoneSecondary?: string;
  location: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  
  // Company Information
  company?: string;
  jobTitle?: string;
  department?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  
  // Meeting & First Contact Information
  whereMet?: string; // Quick description of where you met
  whenMet?: string; // Date when you met
  firstContactDate?: string;
  firstContactMethod?: 'in-person' | 'phone' | 'email' | 'social-media' | 'referral' | 'trade-show' | 'website' | 'other';
  firstContactNotes?: string; // Notes about the first meeting/contact
  
  // Notes Sections
  notes?: string; // General notes
  meetingNotes?: string; // Detailed meeting notes
  internalNotes?: string; // Internal/private notes
  followUpNotes?: string; // Follow-up action items
  
  // Status & Pipeline
  status: 'lead' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost' | 'vip' | 'at-risk';
  stage: string;
  source: string;
  sourceDetails?: string; // More details about the source
  
  // Business Metrics
  totalSpent: number;
  jobsCompleted: number;
  averageRating: number;
  lifetimeValue: number;
  probability: number;
  estimatedValue: number;
  leadScore?: number;
  
  // Contact & Follow-up
  lastContact: string;
  nextFollowUp: string;
  preferredContactMethod?: 'email' | 'phone' | 'text' | 'in-person';
  contactFrequency?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'as-needed';
  
  // Communication Tracking
  emailOpenRate?: number;
  emailClickRate?: number;
  lastEmailSent?: string;
  lastEmailOpened?: string;
  lastCallDate?: string;
  lastMeetingDate?: string;
  
  // Social & Online Presence
  socialLinks?: {
    linkedin?: string;
    facebook?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
  };
  
  // Organization
  tags: string[];
  owner: string;
  assignedTeam?: string[];
  
  // Timestamps
  createdAt: string;
  lastActivity: string;
  updatedAt?: string;
  
  // Custom Fields & Extensibility
  customFields?: Record<string, any>;
  
  // Relationship Data
  relatedContacts?: string[]; // IDs of related contacts
  parentCompany?: string;
  decisionMaker?: boolean;
  budgetAuthority?: boolean;
  
  // User Linking
  userId?: string;
}

export interface CRMDeal {
  id: string;
  customerId: string;
  customerName: string;
  title: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed-won' | 'closed-lost';
  probability: number;
  expectedCloseDate: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
  notes: string;
  userId?: string;
}

export interface CRMTask {
  id: string;
  title: string;
  customerId?: string;
  dealId?: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'not-started' | 'in-progress' | 'completed' | 'cancelled';
  assignedTo: string;
  description: string;
  reminder?: string;
  userId?: string;
}

export interface CRMActivity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'project' | 'payment' | 'note' | 'task' | 'deal';
  date: string;
  description: string;
  outcome: string;
  customerId: string;
  userId: string;
  duration?: number;
  attachments?: string[];
  subject?: string;
  body?: string;
}

export class CRMStore {
  // Customers
  async getCustomers(userId?: string): Promise<CRMCustomer[]> {
    const customers = await kvWrapper.get<CRMCustomer[]>(CRM_STORAGE_KEYS.CUSTOMERS) || [];
    if (userId) {
      return customers.filter(c => c.userId === userId || !c.userId);
    }
    return customers;
  }

  async saveCustomer(customer: CRMCustomer): Promise<void> {
    const customers = await this.getCustomers();
    const index = customers.findIndex(c => c.id === customer.id);
    if (index >= 0) {
      customers[index] = { ...customer, lastActivity: new Date().toISOString() };
    } else {
      customers.push({ ...customer, createdAt: new Date().toISOString(), lastActivity: new Date().toISOString() });
    }
    await kvWrapper.set(CRM_STORAGE_KEYS.CUSTOMERS, customers);
  }

  async deleteCustomer(customerId: string): Promise<void> {
    const customers = await this.getCustomers();
    const filtered = customers.filter(c => c.id !== customerId);
    await kvWrapper.set(CRM_STORAGE_KEYS.CUSTOMERS, filtered);
  }

  async getCustomerById(id: string): Promise<CRMCustomer | null> {
    const customers = await this.getCustomers();
    return customers.find(c => c.id === id) || null;
  }

  // Deals
  async getDeals(userId?: string): Promise<CRMDeal[]> {
    const deals = await kvWrapper.get<CRMDeal[]>(CRM_STORAGE_KEYS.DEALS) || [];
    if (userId) {
      return deals.filter(d => d.userId === userId || !d.userId);
    }
    return deals;
  }

  async saveDeal(deal: CRMDeal): Promise<void> {
    const deals = await this.getDeals();
    const index = deals.findIndex(d => d.id === deal.id);
    if (index >= 0) {
      deals[index] = { ...deal, updatedAt: new Date().toISOString() };
    } else {
      deals.push({ ...deal, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    await kvWrapper.set(CRM_STORAGE_KEYS.DEALS, deals);
  }

  async deleteDeal(dealId: string): Promise<void> {
    const deals = await this.getDeals();
    const filtered = deals.filter(d => d.id !== dealId);
    await kvWrapper.set(CRM_STORAGE_KEYS.DEALS, filtered);
  }

  // Tasks
  async getTasks(userId?: string): Promise<CRMTask[]> {
    const tasks = await kvWrapper.get<CRMTask[]>(CRM_STORAGE_KEYS.TASKS) || [];
    if (userId) {
      return tasks.filter(t => t.userId === userId || !t.userId);
    }
    return tasks;
  }

  async saveTask(task: CRMTask): Promise<void> {
    const tasks = await this.getTasks();
    const index = tasks.findIndex(t => t.id === task.id);
    if (index >= 0) {
      tasks[index] = task;
    } else {
      tasks.push(task);
    }
    await kvWrapper.set(CRM_STORAGE_KEYS.TASKS, tasks);
  }

  async deleteTask(taskId: string): Promise<void> {
    const tasks = await this.getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    await kvWrapper.set(CRM_STORAGE_KEYS.TASKS, filtered);
  }

  // Activities
  async getActivities(customerId?: string, userId?: string): Promise<CRMActivity[]> {
    const activities = await kvWrapper.get<CRMActivity[]>(CRM_STORAGE_KEYS.ACTIVITIES) || [];
    let filtered = activities;
    if (customerId) {
      filtered = filtered.filter(a => a.customerId === customerId);
    }
    if (userId) {
      filtered = filtered.filter(a => a.userId === userId || !a.userId);
    }
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async saveActivity(activity: CRMActivity): Promise<void> {
    const activities = await this.getActivities();
    const index = activities.findIndex(a => a.id === activity.id);
    if (index >= 0) {
      activities[index] = activity;
    } else {
      activities.push({ ...activity, date: new Date().toISOString() });
    }
    await kvWrapper.set(CRM_STORAGE_KEYS.ACTIVITIES, activities);
  }

  async deleteActivity(activityId: string): Promise<void> {
    const activities = await this.getActivities();
    const filtered = activities.filter(a => a.id !== activityId);
    await kvWrapper.set(CRM_STORAGE_KEYS.ACTIVITIES, filtered);
  }
}

export const crmStore = new CRMStore();

