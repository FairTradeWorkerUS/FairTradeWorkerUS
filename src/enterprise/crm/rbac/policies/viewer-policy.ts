// Enterprise CRM Core - RBAC Policy: Viewer
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Viewer role policies
 * Read-only access to most resources
 */
export const VIEWER_POLICIES = `
p, viewer, projects, read, assigned
p, viewer, tasks, read, assigned
p, viewer, invoices, read, assigned
p, viewer, payments, read, assigned
p, viewer, documents, read, assigned
p, viewer, calendar, read, own
p, viewer, reports, read, own
p, viewer, analytics, read, limited
`;
