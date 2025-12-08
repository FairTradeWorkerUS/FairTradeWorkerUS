// Enterprise CRM - Read-Only RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const readOnlyPolicy = `
# Read-Only Policy
# Role: read_only
# Permissions: View-only access to all entities

# All entities - read only
p, read_only, accounts, read, *
p, read_only, contacts, read, *
p, read_only, opportunities, read, *
p, read_only, quotes, read, *
p, read_only, invoices, read, *
p, read_only, payments, read, *
p, read_only, projects, read, *
p, read_only, tasks, read, *
p, read_only, expenses, read, *
p, read_only, documents, read, *
p, read_only, calendar, read, *
p, read_only, reports, read, *
p, read_only, dashboards, read, *

# No write, delete, or modify permissions
# No access to admin functions
g, read_only, user
`;
