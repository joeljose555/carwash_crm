// ─── Auth & Roles ───────────────────────────────────────────────────────────

export type PermissionModule =
  | 'dashboard'
  | 'customers'
  | 'staff'
  | 'payments'
  | 'inventory'
  | 'reports'
  | 'settings'
  | 'roles'

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'export'

export interface Permission {
  module: PermissionModule
  actions: PermissionAction[]
}

export type BaseRoleType = 'manager' | 'supervisor' | 'staff'

export interface Role {
  id: string
  name: string
  baseType: BaseRoleType
  description?: string
  permissions: Permission[]
  isSystem: boolean
  createdAt: string
  createdBy: string
}

export interface User {
  id: string
  email: string
  password: string
  name: string
  phone?: string
  avatar?: string
  roleId: string
  isOwner: boolean
  status: 'active' | 'inactive' | 'locked'
  lastLoginAt?: string
  createdAt: string
  createdBy?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  sessionExpiry: string | null
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

// ─── Customer ────────────────────────────────────────────────────────────────

export type CustomerTag = 'VIP' | 'Fleet' | 'Regular' | 'New'

export interface WashRecord {
  id: string
  date: string
  packageName: string
  amount: number
  staffName: string
  notes?: string
}

export interface Vehicle {
  id: string
  customerId: string
  make: string
  model: string
  year: number
  color: string
  licensePlate: string
  vehicleType: 'sedan' | 'suv' | 'truck' | 'van' | 'motorcycle'
  photos: string[]
  washHistory: WashRecord[]
}

export interface Customer {
  id: string
  name: string
  phone: string
  email?: string
  whatsappEnabled: boolean
  loyaltyPoints: number
  totalVisits: number
  totalSpent: number
  createdAt: string
  notes?: string
  vehicles: Vehicle[]
  tags: CustomerTag[]
}

// ─── Staff ───────────────────────────────────────────────────────────────────

export interface Shift {
  id: string
  staffId: string
  date: string
  startTime: string
  endTime: string
  washesCompleted: number
  clockedIn?: boolean
}

export interface StaffMetrics {
  avgWashTime: number
  totalWashesThisMonth: number
  customerRating: number
  attendanceRate: number
}

export type StaffRole = 'washer' | 'supervisor' | 'cashier' | 'manager'
export type StaffStatus = 'active' | 'inactive' | 'on_leave'

export interface StaffMember {
  id: string
  name: string
  phone: string
  email: string
  userId?: string
  role: StaffRole
  status: StaffStatus
  avatar?: string
  hireDate: string
  hourlyRate: number
  shifts: Shift[]
  performanceMetrics: StaffMetrics
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export type PaymentMethod = 'cash' | 'card' | 'upi' | 'wallet'
export type PaymentStatus = 'pending' | 'completed' | 'refunded'

export interface Discount {
  type: 'percent' | 'flat'
  value: number
  reason: string
}

export interface Payment {
  id: string
  customerId: string
  vehicleId?: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  transactionRef?: string
  paidAt: string
  receiptNumber: string
  discount?: Discount
  collectedBy: string
  serviceName?: string
}

// ─── Inventory ────────────────────────────────────────────────────────────────

export type InventoryCategory = 'chemical' | 'equipment' | 'consumable' | 'accessory'

export interface InventoryItem {
  id: string
  name: string
  category: InventoryCategory
  sku: string
  unit: string
  currentStock: number
  minStockLevel: number
  maxStockLevel: number
  costPerUnit: number
  supplier?: string
  lastRestockedAt?: string
  usagePerWash?: number
}

// ─── Wash Packages ────────────────────────────────────────────────────────────

export interface WashPackage {
  id: string
  name: string
  description: string
  price: number
  duration: number
  includedServices: string[]
  color: string
}

export interface Addon {
  id: string
  name: string
  price: number
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export interface BusinessSettings {
  shopName: string
  address: string
  phone: string
  email: string
  logoUrl?: string
  currency: string
  currencySymbol: string
  operatingHours: {
    open: string
    close: string
    daysOpen: number[]
  }
  dailyTarget: number
}

export interface LoyaltySettings {
  enabled: boolean
  pointsPerRupee: number
  redemptionRatio: number
  bronzeThreshold: number
  silverThreshold: number
  goldThreshold: number
}

export interface NotificationTemplate {
  id: string
  name: string
  trigger: 'booking_confirmed' | 'car_ready' | 'payment_receipt'
  message: string
}

export interface AppSettings {
  business: BusinessSettings
  loyalty: LoyaltySettings
  notificationTemplates: NotificationTemplate[]
}

// ─── Wash Jobs ────────────────────────────────────────────────────────────────

export type WashJobStatus = 'queued' | 'in-progress' | 'completed' | 'cancelled'

export interface WashJob {
  id: string
  customerId: string
  customerName: string
  vehicleId: string
  vehiclePlate: string
  vehicleMakeModel: string
  vehicleColor: string
  vehicleType: string
  packageId: string
  packageName: string
  packageDurationMinutes: number
  packageColor: string
  packagePrice: number
  addonIds: string[]
  addonNames: string[]
  status: WashJobStatus
  queuedAt: string
  startedAt?: string
  completedAt?: string
  notes?: string
}

// ─── UI ───────────────────────────────────────────────────────────────────────

export interface Toast {
  id: string
  variant: 'success' | 'error' | 'warning' | 'info'
  title: string
  description?: string
}

export interface ActivityItem {
  id: string
  type: 'payment' | 'customer' | 'inventory' | 'staff'
  message: string
  timestamp: string
  icon?: string
}
