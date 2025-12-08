// Enterprise CRM - HR Manager RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const hrManagerPolicy = `
# HR Manager Policy
# Role: hr_manager
# Permissions: User management, team management

# Users - full access
p, hr_manager, users, read, *
p, hr_manager, users, write, *
p, hr_manager, users, delete, *
p, hr_manager, users, activate, *
p, hr_manager, users, deactivate, *

# Teams - full access
p, hr_manager, teams, read, *
p, hr_manager, teams, write, *
p, hr_manager, teams, delete, *
p, hr_manager, teams, assign_members, *

# Roles - read only
p, hr_manager, roles, read, *

# Documents - employee documents
p, hr_manager, documents, read, *
p, hr_manager, documents, write, *
p, hr_manager, documents, delete, own

# Calendar - read teams
p, hr_manager, calendar, read, *

# Reports - HR reports
p, hr_manager, reports, read, own
p, hr_manager, reports, write, own

# No access to financials or project details
g, hr_manager, user
`;
