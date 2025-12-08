// Enterprise CRM - System Admin RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const systemAdminPolicy = `
# System Admin Policy
# Role: system_admin
# Permissions: System-level administration

# System Configuration - full access
p, system_admin, system_config, read, *
p, system_admin, system_config, write, *
p, system_admin, system_config, delete, *

# Integrations - full access
p, system_admin, integrations, read, *
p, system_admin, integrations, write, *
p, system_admin, integrations, delete, *
p, system_admin, integrations, activate, *
p, system_admin, integrations, deactivate, *

# Webhooks - full access
p, system_admin, webhooks, read, *
p, system_admin, webhooks, write, *
p, system_admin, webhooks, delete, *
p, system_admin, webhooks, test, *

# Templates - full access
p, system_admin, templates, read, *
p, system_admin, templates, write, *
p, system_admin, templates, delete, *

# Forms - full access
p, system_admin, forms, read, *
p, system_admin, forms, write, *
p, system_admin, forms, delete, *
p, system_admin, forms, publish, *

# Audit Logs - read only
p, system_admin, audit_logs, read, *

# System Monitoring - full access
p, system_admin, monitoring, read, *
p, system_admin, monitoring, write, *

# No access to customer data or financials
g, system_admin, user
`;
