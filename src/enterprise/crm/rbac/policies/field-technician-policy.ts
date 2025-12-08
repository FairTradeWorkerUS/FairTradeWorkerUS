// Enterprise CRM - Field Technician RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const fieldTechnicianPolicy = `
# Field Technician Policy
# Role: field_technician
# Permissions: Own tasks, projects, time tracking

# Tasks - own only
p, field_technician, tasks, read, own
p, field_technician, tasks, write, own
p, field_technician, tasks, complete, own

# Projects - read own
p, field_technician, projects, read, own

# Time Entries - full access own
p, field_technician, time_entries, read, own
p, field_technician, time_entries, write, own
p, field_technician, time_entries, delete, own

# Expenses - own only
p, field_technician, expenses, read, own
p, field_technician, expenses, write, own
p, field_technician, expenses, submit, own

# Calendar - full access
p, field_technician, calendar, read, *
p, field_technician, calendar, write, *

# Documents - read project documents
p, field_technician, documents, read, own
p, field_technician, documents, upload, own

# Inventory - read only
p, field_technician, inventory, read, *

# Equipment - read/checkout
p, field_technician, equipment, read, *
p, field_technician, equipment, checkout, own

# No access to financials, admin, or customer data
g, field_technician, user
`;
