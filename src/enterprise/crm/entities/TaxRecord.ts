// Enterprise CRM Core - Tax Record Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type TaxType = 'INCOME' | 'SALES' | 'PAYROLL' | 'PROPERTY' | 'OTHER';

export interface TaxRecord {
  id: UUID;
  accountId: UUID;
  taxType: TaxType;
  jurisdiction: string; // State, county, city
  taxYear: number;
  period: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'ANNUAL';
  taxableAmountCents: Cents;
  taxAmountCents: Cents;
  taxRate: number; // Percentage (e.g., 7.5 for 7.5%)
  taxVersion: string; // Version of tax law (CRM-Forged C03)
  filedAt?: Date;
  paidAt?: Date;
  filingReference?: string;
  documents: string[]; // Document URLs
  createdAt: Date;
  updatedAt: Date;
}
