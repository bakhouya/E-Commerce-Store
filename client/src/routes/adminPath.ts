// src/routes/adminPath.ts

export const ROUTES = {
  /* ---------- Public ---------- */
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  /* ---------- Admin (root) ---------- */
  ADMIN: '/admin',
  ADMIN_PROFILE: '/admin/profile',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_CHANGE_PASSWORD: '/admin/change-password',

  /* ---------- Ventes ---------- */
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_STATUS: '/admin/order-status',
  ADMIN_REFUNDS: '/admin/refunds',
  ADMIN_OFFERS: '/admin/offers',

  /* ---------- Catalogue ---------- */
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_SERVICES: '/admin/services',
  ADMIN_SLIDERS: '/admin/sliders',
  ADMIN_SUPPLIERS: '/admin/suppliers',

  /* ---------- Finance ---------- */
  ADMIN_TRANSACTIONS: '/admin/transactions',
  ADMIN_EXPENSES: '/admin/expenses',
  ADMIN_EXPENSE_TYPES: '/admin/expense-types',
  ADMIN_VISITORS: '/admin/visitors',

  /* ---------- Administration ---------- */
  ADMIN_USERS: '/admin/users',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_CITIES: '/admin/cities',

  /* ---------- Dynamic helpers ---------- */
  ADMIN_ORDER_DETAIL: (id: string) => `/admin/orders/${id}`,
  ADMIN_PRODUCT_DETAIL: (id: string) => `/admin/products/${id}`,
  ADMIN_USER_DETAIL: (id: string) => `/admin/users/${id}`,
  ADMIN_CATEGORY_DETAIL: (id: string) => `/admin/categories/${id}`,
  ADMIN_ROLE_DETAIL: (id: string) => `/admin/roles/${id}`,
  ADMIN_CITY_DETAIL: (id: string) => `/admin/cities/${id}`,
  ADMIN_SUPPLIER_DETAIL: (id: string) => `/admin/suppliers/${id}`,
  ADMIN_SERVICE_DETAIL: (id: string) => `/admin/services/${id}`,
  ADMIN_SLIDER_DETAIL: (id: string) => `/admin/sliders/${id}`,
  ADMIN_OFFER_DETAIL: (id: string) => `/admin/offers/${id}`,
  ADMIN_TRANSACTION_DETAIL: (id: string) => `/admin/transactions/${id}`,
  ADMIN_EXPENSE_DETAIL: (id: string) => `/admin/expenses/${id}`,
  ADMIN_REFUND_DETAIL: (id: string) => `/admin/refunds/${id}`,
  ADMIN_ORDER_STATUS_DETAIL: (id: string) => `/admin/order-status/${id}`,
  ADMIN_EXPENSE_TYPE_DETAIL: (id: string) => `/admin/expense-types/${id}`,
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey];