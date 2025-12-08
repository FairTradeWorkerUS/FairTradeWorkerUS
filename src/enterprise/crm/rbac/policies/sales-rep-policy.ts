// Enterprise CRM - Sales Rep RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL
// Casbin policy for sales representative role

export const salesRepPolicy = `
# Sales Rep Policy
# Role: sales_rep
# Permissions: Manage own leads, opportunities, quotes

# Leads - own only
p, sales_rep, leads, read, own
p, sales_rep, leads, write, own
p, sales_rep, leads, delete, own

# Opportunities - own only
p, sales_rep, opportunities, read, own
p, sales_rep, opportunities, write, own
p, sales_rep, opportunities, delete, own

# Quotes - own only
p, sales_rep, quotes, read, own
p, sales_rep, quotes, write, own
p, sales_rep, quotes, delete, own
p, sales_rep, quotes, send, own

# Contacts - read own, write own
p, sales_rep, contacts, read, own
p, sales_rep, contacts, write, own

# Accounts - read own, write own
p, sales_rep, accounts, read, own
p, sales_rep, accounts, write, own

# Calendar - full access
p, sales_rep, calendar, read, *
p, sales_rep, calendar, write, *
p, sales_rep, calendar, delete, *

# Reports - read only
p, sales_rep, reports, read, own

# Documents - own only
p, sales_rep, documents, read, own
p, sales_rep, documents, write, own

# No access to financials, admin, or other users' data
g, sales_rep, user
`;
