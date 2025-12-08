// Enterprise CRM - Executive RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const executivePolicy = `
# Executive Policy
# Role: executive
# Permissions: High-level read access to strategic data

# Dashboards - full access
p, executive, dashboards, read, *
p, executive, dashboards, write, own

# Reports - full access
p, executive, reports, read, *
p, executive, reports, create, own

# Analytics - full read access
p, executive, analytics, read, *

# Financial Data - read only
p, executive, invoices, read, *
p, executive, payments, read, *
p, executive, expenses, read, *
p, executive, financial_reports, read, *

# Strategic Entities - read only
p, executive, accounts, read, *
p, executive, opportunities, read, *
p, executive, contracts, read, *
p, executive, projects, read, *

# Team Performance - read only
p, executive, teams, read, *
p, executive, users, read, *

# No write access to operational data
# No access to admin functions
g, executive, user
`;
