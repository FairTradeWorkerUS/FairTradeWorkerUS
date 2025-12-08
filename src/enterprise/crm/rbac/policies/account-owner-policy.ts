// Enterprise CRM Core - RBAC Policy: Account Owner
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Account Owner role policies
 * Full access to own account resources
 */
export const ACCOUNT_OWNER_POLICIES = `
p, account_owner, accounts, *, own
p, account_owner, projects, *, own
p, account_owner, invoices, *, own
p, account_owner, payments, *, own
p, account_owner, quotes, *, own
p, account_owner, contracts, *, own
p, account_owner, documents, *, own
p, account_owner, reports, *, own
p, account_owner, settings, *, own
p, account_owner, users, read, account
p, account_owner, users, create, account
p, account_owner, users, update, account
p, account_owner, users, delete, account
p, account_owner, teams, *, account
p, account_owner, analytics, read, account
g, account_owner, authenticated_user
`;
