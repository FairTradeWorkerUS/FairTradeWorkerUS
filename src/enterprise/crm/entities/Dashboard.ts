// Enterprise CRM Core - Dashboard Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type WidgetType = 
  | 'CHART' 
  | 'METRIC' 
  | 'TABLE' 
  | 'LIST' 
  | 'MAP' 
  | 'TIMELINE';

export interface DashboardWidget {
  id: UUID;
  type: WidgetType;
  title: string;
  config: Record<string, any>;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Dashboard {
  id: UUID;
  accountId: UUID;
  userId?: UUID; // Personal dashboard
  name: string;
  description?: string;
  widgets: DashboardWidget[];
  isDefault: boolean;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}
