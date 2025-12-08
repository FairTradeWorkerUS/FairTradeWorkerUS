// Enterprise CRM - IT Support RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const itSupportPolicy = `
# IT Support Policy
# Role: it_support
# Permissions: Technical support and troubleshooting

# User Accounts - support access
p, it_support, users, read, *
p, it_support, users, reset_password, *
p, it_support, users, unlock, *

# System Health - read access
p, it_support, system_health, read, *
p, it_support, logs, read, *

# Integrations - read and test
p, it_support, integrations, read, *
p, it_support, integrations, test, *

# Troubleshooting - full access
p, it_support, troubleshooting, read, *
p, it_support, troubleshooting, execute, *

# Support Tickets - full access
p, it_support, tickets, read, *
p, it_support, tickets, write, *
p, it_support, tickets, assign, *
p, it_support, tickets, resolve, *

# No access to business data or financials
g, it_support, user
`;
