// Enterprise CRM Core - Expense Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID, Cents } from '@/enterprise/crm/types/primitives';

export type ExpenseStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID';

export type ExpenseCategory = 
  | 'TRAVEL' 
  | 'MEALS' 
  | 'MATERIALS' 
  | 'EQUIPMENT' 
  | 'SUPPLIES' 
  | 'SUBCONTRACTOR' 
  | 'OTHER';

export interface Expense {
  id: UUID;
  accountId: UUID;
  projectId?: UUID;
  taskId?: UUID;
  category: ExpenseCategory;
  description: string;
  amountCents: Cents;
  status: ExpenseStatus;
  receiptUrl?: string;
  receiptHash?: string; // SHA-256 for integrity
  submittedBy: UUID;
  approvedBy?: UUID;
  approvedAt?: Date;
  paidAt?: Date;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
