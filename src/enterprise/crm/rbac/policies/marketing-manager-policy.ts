// Enterprise CRM - Marketing Manager RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const marketingManagerPolicy = `
# Marketing Manager Policy
# Role: marketing_manager
# Permissions: Marketing and campaign management

# Campaigns - full access
p, marketing_manager, campaigns, read, *
p, marketing_manager, campaigns, write, *
p, marketing_manager, campaigns, delete, *
p, marketing_manager, campaigns, launch, *

# Leads - full access
p, marketing_manager, leads, read, *
p, marketing_manager, leads, write, *
p, marketing_manager, leads, qualify, *

# Email Templates - full access
p, marketing_manager, email_templates, read, *
p, marketing_manager, email_templates, write, *
p, marketing_manager, email_templates, delete, *

# Forms - full access
p, marketing_manager, forms, read, *
p, marketing_manager, forms, write, *
p, marketing_manager, forms, publish, *

# Reports - marketing reports
p, marketing_manager, reports, read, own
p, marketing_manager, reports, write, own

# Contacts - read/write
p, marketing_manager, contacts, read, *
p, marketing_manager, contacts, write, *

# Accounts - read only
p, marketing_manager, accounts, read, *

# No access to financials or admin
g, marketing_manager, user
`;
