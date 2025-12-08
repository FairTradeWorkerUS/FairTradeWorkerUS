// Enterprise CRM - Data Analyst RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const dataAnalystPolicy = `
# Data Analyst Policy
# Role: data_analyst
# Permissions: Read-only access to data for analysis

# Reports - full access
p, data_analyst, reports, read, *
p, data_analyst, reports, write, own
p, data_analyst, reports, create, own

# Dashboards - read and create own
p, data_analyst, dashboards, read, *
p, data_analyst, dashboards, write, own
p, data_analyst, dashboards, create, own

# Data Export - full access
p, data_analyst, export, read, *
p, data_analyst, export, execute, *

# Analytics - full access
p, data_analyst, analytics, read, *
p, data_analyst, analytics, execute, *

# Entities - read only
p, data_analyst, accounts, read, *
p, data_analyst, contacts, read, *
p, data_analyst, opportunities, read, *
p, data_analyst, projects, read, *
p, data_analyst, invoices, read, *
p, data_analyst, payments, read, *

# No write access to operational data
# No access to admin or sensitive data
g, data_analyst, user
`;
