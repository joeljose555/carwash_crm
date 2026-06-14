import type { Permission, PermissionModule, PermissionAction } from '@/types'

export const PERMISSION_MODULES: PermissionModule[] = [
  'dashboard',
  'customers',
  'staff',
  'payments',
  'inventory',
  'reports',
  'settings',
  'roles',
]

export const PERMISSION_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'delete',
  'export',
]

export const OWNER_PERMISSIONS: Permission[] = PERMISSION_MODULES.map((module) => ({
  module,
  actions: [...PERMISSION_ACTIONS],
}))

export const DEFAULT_MANAGER_PERMISSIONS: Permission[] = [
  { module: 'dashboard', actions: ['view'] },
  { module: 'customers', actions: ['view', 'create', 'edit', 'delete', 'export'] },
  { module: 'staff', actions: ['view', 'create', 'edit'] },
  { module: 'payments', actions: ['view', 'create', 'edit', 'export'] },
  { module: 'inventory', actions: ['view', 'create', 'edit'] },
  { module: 'reports', actions: ['view', 'export'] },
  { module: 'settings', actions: ['view', 'edit'] },
  { module: 'roles', actions: ['view'] },
]

export const DEFAULT_SUPERVISOR_PERMISSIONS: Permission[] = [
  { module: 'dashboard', actions: ['view'] },
  { module: 'customers', actions: ['view', 'create', 'edit'] },
  { module: 'staff', actions: ['view'] },
  { module: 'payments', actions: ['view', 'create'] },
  { module: 'inventory', actions: ['view'] },
  { module: 'reports', actions: ['view'] },
]

export const DEFAULT_STAFF_PERMISSIONS: Permission[] = [
  { module: 'dashboard', actions: ['view'] },
  { module: 'customers', actions: ['view'] },
  { module: 'payments', actions: ['view', 'create'] },
]

export const WASH_PACKAGES = [
  {
    id: 'pkg-1',
    name: 'Express',
    description: 'Quick exterior wash and dry',
    price: 299,
    duration: 20,
    includedServices: ['Exterior wash', 'Rinse', 'Air dry'],
    color: '#3B82F6',
  },
  {
    id: 'pkg-2',
    name: 'Standard',
    description: 'Full exterior wash with interior wipe',
    price: 499,
    duration: 40,
    includedServices: ['Exterior wash', 'Interior wipe', 'Glass clean', 'Tyre shine'],
    color: '#10B981',
  },
  {
    id: 'pkg-3',
    name: 'Premium',
    description: 'Complete wash with full interior cleaning',
    price: 799,
    duration: 60,
    includedServices: ['All Standard services', 'Vacuum', 'Dashboard polish', 'Fragrance'],
    color: '#8B5CF6',
  },
  {
    id: 'pkg-4',
    name: 'Detailing',
    description: 'Professional full car detailing',
    price: 1999,
    duration: 180,
    includedServices: ['All Premium services', 'Clay bar', 'Wax coat', 'Engine clean', 'Leather care'],
    color: '#F59E0B',
  },
]

export const ADDONS = [
  { id: 'addon-1', name: 'Interior Vacuum', price: 99 },
  { id: 'addon-2', name: 'Tyre Shine', price: 79 },
  { id: 'addon-3', name: 'Dashboard Polish', price: 99 },
  { id: 'addon-4', name: 'Wax Coat', price: 149 },
  { id: 'addon-5', name: 'Engine Clean', price: 299 },
  { id: 'addon-6', name: 'Fragrance', price: 49 },
]

export const VEHICLE_TYPES = ['sedan', 'suv', 'truck', 'van', 'motorcycle'] as const

export const LOYALTY_TIERS = {
  bronze: { label: 'Bronze', minPoints: 0, color: '#CD7F32' },
  silver: { label: 'Silver', minPoints: 500, color: '#94A3B8' },
  gold: { label: 'Gold', minPoints: 1500, color: '#F59E0B' },
}

export const CURRENCY_SYMBOL = '₹'
