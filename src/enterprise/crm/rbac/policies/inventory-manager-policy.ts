// Enterprise CRM - Inventory Manager RBAC Policy
// v2.2.0-400K-CRUISE-CONTROL

export const inventoryManagerPolicy = `
# Inventory Manager Policy
# Role: inventory_manager
# Permissions: Full inventory management

# Inventory - full access
p, inventory_manager, inventory, read, *
p, inventory_manager, inventory, write, *
p, inventory_manager, inventory, delete, *
p, inventory_manager, inventory, adjust, *

# Purchase Orders - full access
p, inventory_manager, purchase_orders, read, *
p, inventory_manager, purchase_orders, write, *
p, inventory_manager, purchase_orders, approve, *

# Suppliers - full access
p, inventory_manager, suppliers, read, *
p, inventory_manager, suppliers, write, *

# Equipment - full access
p, inventory_manager, equipment, read, *
p, inventory_manager, equipment, write, *
p, inventory_manager, equipment, checkout, *
p, inventory_manager, equipment, return, *

# Reports - inventory reports
p, inventory_manager, reports, read, own
p, inventory_manager, reports, write, own

# No access to customer data or financials
g, inventory_manager, user
`;
