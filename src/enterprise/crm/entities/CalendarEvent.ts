// Enterprise CRM Core - Calendar Event Entity
// v2.2.0-400K-CRUISE-CONTROL

import { UUID } from '@/enterprise/crm/types/primitives';

export type CalendarEventType = 'APPOINTMENT' | 'MEETING' | 'TASK' | 'BLOCK' | 'REMINDER';

export interface CalendarEvent {
  id: UUID;
  accountId: UUID;
  userId: UUID; // Owner
  projectId?: UUID;
  type: CalendarEventType;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  location?: string;
  attendees: UUID[]; // User IDs
  isRecurring: boolean;
  recurrenceRule?: string; // iCal RRULE format
  reminderMinutes?: number[];
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
