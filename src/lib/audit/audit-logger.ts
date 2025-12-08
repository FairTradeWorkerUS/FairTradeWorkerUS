// Enterprise CRM - Audit Logger
// v2.2.0-400K-CRUISE-CONTROL
// Immutable audit log for compliance and security

import { createClient } from '@supabase/supabase-js';
import type { AuditLog, AuditAction } from '@/enterprise/crm/entities/AuditLog';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL || '',
  process.env.VITE_SUPABASE_SERVICE_ROLE_KEY || ''
);

/**
 * Audit Logger
 * Logs all significant actions for compliance and security
 */
export class AuditLogger {
  /**
   * Log audit event
   */
  async log(
    accountId: string,
    userId: string,
    action: AuditAction,
    entityType: string,
    entityId: string,
    changes?: Record<string, { old: any; new: any }>,
    metadata?: Record<string, any>
  ): Promise<string> {
    const auditLogId = crypto.randomUUID();
    const request = this.getRequestMetadata();

    const auditLog: Omit<AuditLog, 'id' | 'timestamp'> = {
      accountId,
      userId,
      action,
      entityType,
      entityId,
      changes,
      ipAddress: request.ipAddress,
      userAgent: request.userAgent,
      metadata: metadata || {},
    };

    // Insert into audit log (immutable - no updates allowed)
    await supabase.from('audit_logs').insert({
      id: auditLogId,
      account_id: accountId,
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      changes: changes || {},
      ip_address: request.ipAddress,
      user_agent: request.userAgent,
      metadata: metadata || {},
      timestamp: new Date().toISOString(),
    });

    return auditLogId;
  }

  /**
   * Query audit logs
   */
  async query(filters: AuditLogFilters): Promise<AuditLog[]> {
    let query = supabase.from('audit_logs').select('*');

    if (filters.accountId) {
      query = query.eq('account_id', filters.accountId);
    }

    if (filters.userId) {
      query = query.eq('user_id', filters.userId);
    }

    if (filters.entityType) {
      query = query.eq('entity_type', filters.entityType);
    }

    if (filters.entityId) {
      query = query.eq('entity_id', filters.entityId);
    }

    if (filters.action) {
      query = query.eq('action', filters.action);
    }

    if (filters.startDate) {
      query = query.gte('timestamp', filters.startDate.toISOString());
    }

    if (filters.endDate) {
      query = query.lte('timestamp', filters.endDate.toISOString());
    }

    query = query.order('timestamp', { ascending: false }).limit(filters.limit || 100);

    const { data } = await query;

    return (data || []).map(this.mapToAuditLog);
  }

  /**
   * Get request metadata (IP, User-Agent)
   */
  private getRequestMetadata(): { ipAddress?: string; userAgent?: string } {
    // In browser, get from headers
    // In Node.js, get from request object
    return {
      ipAddress: undefined, // Would be populated from request
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    };
  }

  /**
   * Map database row to AuditLog entity
   */
  private mapToAuditLog(row: any): AuditLog {
    return {
      id: row.id,
      accountId: row.account_id,
      userId: row.user_id,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      changes: row.changes || {},
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      metadata: row.metadata || {},
      timestamp: new Date(row.timestamp),
    };
  }
}

export interface AuditLogFilters {
  accountId?: string;
  userId?: string;
  entityType?: string;
  entityId?: string;
  action?: AuditAction;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}
