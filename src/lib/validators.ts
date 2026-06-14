import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const customerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  whatsappEnabled: z.boolean(),
  notes: z.string().optional(),
})

export const vehicleSchema = z.object({
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.number().min(2000).max(new Date().getFullYear() + 1),
  color: z.string().min(1, 'Color is required'),
  licensePlate: z.string().min(5, 'Enter a valid license plate'),
  vehicleType: z.enum(['sedan', 'suv', 'truck', 'van', 'motorcycle']),
})

export const staffSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email'),
  role: z.enum(['washer', 'supervisor', 'cashier', 'manager']),
  hireDate: z.string(),
  hourlyRate: z.number().min(1, 'Hourly rate is required'),
})

export const paymentSchema = z.object({
  customerId: z.string().min(1, 'Customer is required'),
  amount: z.number().min(1, 'Amount is required'),
  method: z.enum(['cash', 'card', 'upi', 'wallet']),
  transactionRef: z.string().optional(),
  discountType: z.enum(['percent', 'flat']).optional(),
  discountValue: z.number().optional(),
  discountReason: z.string().optional(),
})

export const roleSchema = z.object({
  name: z.string().min(2, 'Role name is required'),
  baseType: z.enum(['manager', 'supervisor', 'staff']),
  description: z.string().optional(),
})

export const userSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  roleId: z.string().min(1, 'Role is required'),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>
export type CustomerFormData = z.infer<typeof customerSchema>
export type VehicleFormData = z.infer<typeof vehicleSchema>
export type StaffFormData = z.infer<typeof staffSchema>
export type PaymentFormData = z.infer<typeof paymentSchema>
export type RoleFormData = z.infer<typeof roleSchema>
export type UserFormData = z.infer<typeof userSchema>
