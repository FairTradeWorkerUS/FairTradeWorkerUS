// Enterprise CRM Core - RBAC Policy: Financial Manager
// v2.2.0-400K-CRUISE-CONTROL

/**
 * Financial Manager role policies
 * Access to financial data and operations
 */
export const FINANCIAL_MANAGER_POLICIES = `
p, financial_manager, invoices, *, account
p, financial_manager, payments, *, account
p, financial_manager, expenses, *, account
p, financial_manager, quotes, read, account
p, financial_manager, quotes, approve, account
p, financial_manager, tax_records, *, account
p, financial_manager, reports, read, financial
p, financial_manager, reports, create, financial
p, financial_manager, analytics, read, financial
p, financial_manager, accounts, read, account
g, financial_manager, authenticated_user
`;
