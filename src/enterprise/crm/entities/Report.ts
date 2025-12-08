// Enterprise CRM Core - Report Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type ReportType = 
  | 'FINANCIAL' 
  | 'SALES' 
  | 'PROJECT' 
  | 'CUSTOMER' 
  | 'OPERATIONAL' 
  | 'CUSTOM';

export type ReportFormat = 'PDF' | 'EXCEL' | 'CSV' | 'JSON' | 'HTML';

export interface Report {
  id: UUID;
  accountId: UUID;
  name: string;
  type: ReportType;
  format: ReportFormat;
  query: string; // SQL or query definition
  parameters: Record<string, any>;
  schedule?: string; // Cron expression
  lastRunAt?: Date;
  nextRunAt?: Date;
  generatedFileUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
