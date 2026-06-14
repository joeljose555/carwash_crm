import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline'
  size?: 'sm' | 'md'
  className?: string
  dot?: boolean
}

export function Badge({ children, variant = 'default', size = 'sm', className, dot }: BadgeProps) {
  const base = 'inline-flex items-center gap-1 rounded-full font-medium'

  const variants = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    outline: 'border border-slate-300 text-slate-600 bg-transparent',
  }

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  }

  return (
    <span className={cn(base, variants[variant], sizes[size], className)}>
      {dot && (
        <span
          className={cn(
            'h-1.5 w-1.5 rounded-full',
            {
              'bg-slate-500': variant === 'default',
              'bg-green-500 animate-pulse': variant === 'success',
              'bg-amber-500 animate-pulse': variant === 'warning',
              'bg-red-500': variant === 'danger',
              'bg-blue-500': variant === 'info',
            }
          )}
        />
      )}
      {children}
    </span>
  )
}

// Status badge for staff status
export function StaffStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant']; dot?: boolean }> = {
    active: { label: 'Active', variant: 'success', dot: true },
    inactive: { label: 'Inactive', variant: 'default' },
    on_leave: { label: 'On Leave', variant: 'warning', dot: true },
  }
  const config = map[status] ?? { label: status, variant: 'default' }
  return <Badge variant={config.variant} dot={config.dot}>{config.label}</Badge>
}

// Payment status badge
export function PaymentStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    pending: { label: 'Pending', variant: 'warning' },
    completed: { label: 'Paid', variant: 'success' },
    refunded: { label: 'Refunded', variant: 'danger' },
  }
  const config = map[status] ?? { label: status, variant: 'default' }
  return <Badge variant={config.variant}>{config.label}</Badge>
}

// Role base type badge
export function RoleTypeBadge({ type }: { type: string }) {
  const map: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
    manager: { label: 'Manager', variant: 'info' },
    supervisor: { label: 'Supervisor', variant: 'warning' },
    staff: { label: 'Staff', variant: 'default' },
  }
  const config = map[type] ?? { label: type, variant: 'default' }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
