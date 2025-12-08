// Enterprise CRM - Customer Support RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const customerSupportPolicy = `
# Customer Support Policy
# Role: customer_support
# Permissions: Support tickets, customer communication

# Support Tickets - full access
p, customer_support, tickets, read, *
p, customer_support, tickets, write, *
p, customer_support, tickets, delete, own
p, customer_support, tickets, assign, *
p, customer_support, tickets, close, *

# Contacts - read/write own accounts
p, customer_support, contacts, read, *
p, customer_support, contacts, write, own

# Accounts - read only
p, customer_support, accounts, read, *

# Documents - read customer documents
p, customer_support, documents, read, *
p, customer_support, documents, write, own

# Communication - full access
p, customer_support, emails, read, *
p, customer_support, emails, write, *
p, customer_support, sms, read, *
p, customer_support, sms, write, *

# Calendar - read own
p, customer_support, calendar, read, own
p, customer_support, calendar, write, own

# No access to financials, admin, or other sensitive data
g, customer_support, user
`;
