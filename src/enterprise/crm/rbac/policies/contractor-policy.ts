// Enterprise CRM Core - RBAC Policy: Contractor
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Contractor role policies
 * Access to own projects, jobs, invoices
 */
export const CONTRACTOR_POLICIES = `
p, contractor, projects, read, own
p, contractor, projects, update, own
p, contractor, jobs, create, own
p, contractor, jobs, read, own
p, contractor, jobs, update, own
p, contractor, invoices, read, own
p, contractor, invoices, create, own
p, contractor, payments, read, own
p, contractor, expenses, create, own
p, contractor, expenses, read, own
p, contractor, calendar, *, own
p, contractor, documents, upload, own
p, contractor, documents, read, own
g, contractor, authenticated_user
`;
