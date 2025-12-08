// Enterprise CRM Core - RBAC Policy: Admin
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Admin role policies
 * Full access to all resources
 */
export const ADMIN_POLICIES = `
p, admin, *, *, allow
p, admin, accounts, create, allow
p, admin, accounts, read, allow
p, admin, accounts, update, allow
p, admin, accounts, delete, allow
p, admin, users, create, allow
p, admin, users, read, allow
p, admin, users, update, allow
p, admin, users, delete, allow
p, admin, projects, *, allow
p, admin, invoices, *, allow
p, admin, payments, *, allow
p, admin, reports, *, allow
p, admin, settings, *, allow
g, admin, super_admin, allow
`;
