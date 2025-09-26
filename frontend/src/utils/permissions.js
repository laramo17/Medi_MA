// Role-based permissions utility
export const ROLES = {
  ADMIN: 'admin',
  PHARMACIEN: 'pharmacien',
  ASSISTANT: 'assistant'
};

// Permission definitions
export const PERMISSIONS = {
  // User Management
  CREATE_USERS: 'create_users',
  EDIT_USERS: 'edit_users',
  DELETE_USERS: 'delete_users',
  
  // Supplier Management
  CREATE_SUPPLIERS: 'create_suppliers',
  EDIT_SUPPLIERS: 'edit_suppliers',
  DELETE_SUPPLIERS: 'delete_suppliers',
  
  // Order Management
  CREATE_ORDERS: 'create_orders',
  EDIT_ORDERS: 'edit_orders',
  DELETE_ORDERS: 'delete_orders',
  
  // Stock Management
  UPDATE_STOCK: 'update_stock',
  MANAGE_INVENTORY: 'manage_inventory',
  
  // Sales Management
  CREATE_SALES: 'create_sales',
  VIEW_SALES: 'view_sales',
  
  // Client Management
  CREATE_CLIENTS: 'create_clients',
  EDIT_CLIENTS: 'edit_clients',
  DELETE_CLIENTS: 'delete_clients',
  
  // Medication Management
  CREATE_MEDICATIONS: 'create_medications',
  EDIT_MEDICATIONS: 'edit_medications',
  DELETE_MEDICATIONS: 'delete_medications',
  
  // Financial Operations
  VIEW_TRANSACTIONS: 'view_transactions',
  MANAGE_CASH_REGISTER: 'manage_cash_register',
  
  // Reports
  VIEW_REPORTS: 'view_reports',
  VIEW_ANALYTICS: 'view_analytics'
};

// Role permissions mapping
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    // Full access - can do everything
    PERMISSIONS.CREATE_USERS,
    PERMISSIONS.EDIT_USERS,
    PERMISSIONS.DELETE_USERS,
    PERMISSIONS.CREATE_SUPPLIERS,
    PERMISSIONS.EDIT_SUPPLIERS,
    PERMISSIONS.DELETE_SUPPLIERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.EDIT_ORDERS,
    PERMISSIONS.DELETE_ORDERS,
    PERMISSIONS.UPDATE_STOCK,
    PERMISSIONS.MANAGE_INVENTORY,
    PERMISSIONS.CREATE_SALES,
    PERMISSIONS.VIEW_SALES,
    PERMISSIONS.CREATE_CLIENTS,
    PERMISSIONS.EDIT_CLIENTS,
    PERMISSIONS.DELETE_CLIENTS,
    PERMISSIONS.CREATE_MEDICATIONS,
    PERMISSIONS.EDIT_MEDICATIONS,
    PERMISSIONS.DELETE_MEDICATIONS,
    PERMISSIONS.VIEW_TRANSACTIONS,
    PERMISSIONS.MANAGE_CASH_REGISTER,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.VIEW_ANALYTICS
  ],
  
  [ROLES.PHARMACIEN]: [
    // Can do everything except user management
    PERMISSIONS.CREATE_SUPPLIERS,
    PERMISSIONS.EDIT_SUPPLIERS,
    PERMISSIONS.DELETE_SUPPLIERS,
    PERMISSIONS.CREATE_ORDERS,
    PERMISSIONS.EDIT_ORDERS,
    PERMISSIONS.DELETE_ORDERS,
    PERMISSIONS.UPDATE_STOCK,
    PERMISSIONS.MANAGE_INVENTORY,
    PERMISSIONS.CREATE_SALES,
    PERMISSIONS.VIEW_SALES,
    PERMISSIONS.CREATE_CLIENTS,
    PERMISSIONS.EDIT_CLIENTS,
    PERMISSIONS.DELETE_CLIENTS,
    PERMISSIONS.CREATE_MEDICATIONS,
    PERMISSIONS.EDIT_MEDICATIONS,
    PERMISSIONS.DELETE_MEDICATIONS,
    PERMISSIONS.VIEW_TRANSACTIONS,
    PERMISSIONS.MANAGE_CASH_REGISTER,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.VIEW_ANALYTICS
    // NO USER MANAGEMENT PERMISSIONS
  ],
  
  [ROLES.ASSISTANT]: [
    // Limited access - can only sell and view
    PERMISSIONS.CREATE_SALES,
    PERMISSIONS.VIEW_SALES,
    PERMISSIONS.CREATE_CLIENTS,
    PERMISSIONS.EDIT_CLIENTS,
    PERMISSIONS.DELETE_CLIENTS,
    PERMISSIONS.VIEW_TRANSACTIONS,
    PERMISSIONS.MANAGE_CASH_REGISTER,
    PERMISSIONS.VIEW_REPORTS
    // NO USER MANAGEMENT
    // NO SUPPLIER MANAGEMENT
    // NO ORDER MANAGEMENT (cannot buy from suppliers)
    // NO STOCK UPDATES (except automatic from sales)
    // NO MEDICATION MANAGEMENT
  ]
};

/**
 * Check if a user has a specific permission
 * @param {string} userRole - The user's role
 * @param {string} permission - The permission to check
 * @returns {boolean}
 */
export const hasPermission = (userRole, permission) => {
  if (!userRole || !permission) return false;
  
  const userPermissions = ROLE_PERMISSIONS[userRole] || [];
  return userPermissions.includes(permission);
};

/**
 * Check if user can manage users (create/edit/delete)
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canManageUsers = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.CREATE_USERS);
};

/**
 * Check if user can manage suppliers
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canManageSuppliers = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.CREATE_SUPPLIERS);
};

/**
 * Check if user can manage orders (buy from suppliers)
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canManageOrders = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.CREATE_ORDERS);
};

/**
 * Check if user can update stock manually
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canUpdateStock = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.UPDATE_STOCK);
};

/**
 * Check if user can manage medications
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canManageMedications = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.CREATE_MEDICATIONS);
};

/**
 * Check if user can create sales
 * @param {string} userRole - The user's role
 * @returns {boolean}
 */
export const canCreateSales = (userRole) => {
  return hasPermission(userRole, PERMISSIONS.CREATE_SALES);
};

/**
 * Filter modules based on user permissions
 * @param {Array} modules - Array of module objects
 * @param {string} userRole - The user's role
 * @returns {Array} Filtered modules
 */
export const getAccessibleModules = (modules, userRole) => {
  if (!userRole) return [];
  
  return modules.filter(module => {
    switch (module.id) {
      case 'utilisateurs':
        return canManageUsers(userRole);
      case 'fournisseurs':
        return canManageSuppliers(userRole);
      case 'commandes':
        return canManageOrders(userRole);
      case 'medicaments':
        return canManageMedications(userRole);
      case 'ventes':
        return canCreateSales(userRole);
      case 'clients':
      case 'transactions':
      case 'ordonnances':
      case 'overview':
        return true; // Everyone can view these
      default:
        return true;
    }
  });
};

/**
 * Get user role display name
 * @param {string} role - The role string
 * @returns {string} Display name
 */
export const getRoleDisplayName = (role) => {
  const roleNames = {
    [ROLES.ADMIN]: 'Administrateur',
    [ROLES.PHARMACIEN]: 'Pharmacien',
    [ROLES.ASSISTANT]: 'Assistant'
  };
  return roleNames[role] || role;
};
