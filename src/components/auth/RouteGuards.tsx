import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { usePermission } from '@/hooks/usePermission'
import type { PermissionModule } from '@/types'
import { Loader } from '@/components/ui/Loader'

// Redirects to /dashboard if already authenticated
export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) return <Loader fullScreen text="Loading…" />
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

// Redirects to /login if not authenticated
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <Loader fullScreen text="Loading…" />
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return <Outlet />
}

// Guards a route by required module permission
interface ModuleGuardProps {
  module: PermissionModule
}

export function ModuleGuard({ module }: ModuleGuardProps) {
  const { canAccess } = usePermission()

  if (!canAccess(module)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
          <span className="text-3xl">🔒</span>
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h2>
        <p className="text-slate-500 max-w-sm">
          You don't have permission to view this page. Contact your administrator to request access.
        </p>
      </div>
    )
  }

  return <Outlet />
}
