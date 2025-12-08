// Enterprise CRM - Accounting RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL
// Casbin policy for accounting role

export const accountingPolicy = `
# Accounting Policy
# Role: accounting
# Permissions: Full financial data access

# Invoices - full access
p, accounting, invoices, read, *
p, accounting, invoices, write, *
p, accounting, invoices, delete, *
p, accounting, invoices, send, *
p, accounting, invoices, void, *

# Payments - full access
p, accounting, payments, read, *
p, accounting, payments, write, *
p, accounting, payments, delete, *
p, accounting, payments, process, *
p, accounting, payments, refund, *

# Expenses - full access
p, accounting, expenses, read, *
p, accounting, expenses, write, *
p, accounting, expenses, delete, *
p, accounting, expenses, approve, *
p, accounting, expenses, reject, *

# Tax Records - full access
p, accounting, tax_records, read, *
p, accounting, tax_records, write, *
p, accounting, tax_records, delete, *

# Financial Reports - full access
p, accounting, reports, read, *
p, accounting, reports, write, *

# Accounts - read only (customer data)
p, accounting, accounts, read, *

# No access to leads, opportunities, projects
g, accounting, user
`;
