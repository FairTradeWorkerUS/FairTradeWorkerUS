// Enterprise CRM Core - RBAC Policy: Homeowner
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Homeowner role policies
 * Access to own jobs, quotes, payments
 */
export const HOMEOWNER_POLICIES = `
p, homeowner, jobs, create, own
p, homeowner, jobs, read, own
p, homeowner, jobs, update, own
p, homeowner, quotes, read, own
p, homeowner, quotes, accept, own
p, homeowner, quotes, reject, own
p, homeowner, invoices, read, own
p, homeowner, payments, create, own
p, homeowner, payments, read, own
p, homeowner, contracts, read, own
p, homeowner, contracts, sign, own
p, homeowner, calendar, read, own
p, homeowner, documents, read, own
g, homeowner, authenticated_user
`;
