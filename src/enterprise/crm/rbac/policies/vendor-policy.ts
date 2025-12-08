// Enterprise CRM - Vendor RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const vendorPolicy = `
# Vendor Policy
# Role: vendor
# Permissions: Vendor-specific access

# Purchase Orders - read own
p, vendor, purchase_orders, read, own
p, vendor, purchase_orders, update_status, own

# Invoices - create and read own
p, vendor, invoices, read, own
p, vendor, invoices, create, own
p, vendor, invoices, update, own

# Payments - read own
p, vendor, payments, read, own

# Contracts - read own
p, vendor, contracts, read, own

# Documents - upload vendor documents
p, vendor, documents, read, own
p, vendor, documents, upload, own

# Profile - full access
p, vendor, profile, read, *
p, vendor, profile, write, own

# No access to customer data, financials, or admin
g, vendor, user
`;
