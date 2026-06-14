import type { ReactNode } from 'react'
import { usePermission } from '@/hooks/usePermission'
import type { PermissionModule, PermissionAction } from '@/types'

interface RoleGuardProps {
  module: PermissionModule
  action?: PermissionAction
  fallback?: ReactNode
  children: ReactNode
}

export function RoleGuard({ module, action = 'view', fallback = null, children }: RoleGuardProps) {
  const { hasPermission } = usePermission()

  if (!hasPermission(module, action)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
