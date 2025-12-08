// Enterprise CRM Core - Account Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, PositiveInt } from '@/enterprise/crm/types/primitives';
import { Contact } from './Contact';
import { Opportunity } from './Opportunity';
import { Contract } from './Contract';
import { SOC2Metadata } from '@/enterprise/compliance/types/soc2';

/**
 * NAICS Code for industry classification
 */
export type NAICSCode = string; // 6-digit NAICS code

/**
 * Account type classification
 */
export type AccountType = 'HOMEOWNER' | 'COMMERCIAL' | 'GOVERNMENT';

/**
 * Enterprise Account Entity
 * Central entity in CRM system - represents customers, partners, or prospects
 */
export interface Account {
  id: UUID;
  type: AccountType;
  industry?: NAICSCode;
  annualRevenue: PositiveInt; // Revenue in cents
  contacts: Contact[];
  opportunities: Opportunity[];
  contracts: Contract[];
  compliance: SOC2Metadata;
  createdAt: Date;
  updatedAt: Date;
  version: number; // Optimistic locking
}

/**
 * Account creation input
 */
export interface CreateAccountInput {
  type: AccountType;
  industry?: NAICSCode;
  annualRevenue: number;
  primaryContact: Omit<Contact, 'id' | 'accountId' | 'createdAt'>;
}

/**
 * Account update input
 */
export interface UpdateAccountInput {
  industry?: NAICSCode;
  annualRevenue?: number;
}

/**
 * Account query filters
 */
export interface AccountFilters {
  type?: AccountType;
  industry?: NAICSCode;
  minRevenue?: number;
  maxRevenue?: number;
  hasActiveOpportunities?: boolean;
  complianceStatus?: 'compliant' | 'non-compliant' | 'pending';
}
