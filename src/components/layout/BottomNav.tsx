import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  BarChart3,
  Settings,
  Shield,
  LogOut,
  MoreHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { usePermission } from '@/hooks/usePermission'
import type { PermissionModule } from '@/types'

interface NavItem {
  label: string
  path: string
  icon: React.ReactNode
  module: PermissionModule
}

const ALL_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, module: 'dashboard' },
  { label: 'Customers', path: '/customers', icon: <Users className="h-5 w-5" />, module: 'customers' },
  { label: 'Staff',     path: '/staff',     icon: <UserCheck className="h-5 w-5" />,  module: 'staff' },
  { label: 'Payments',  path: '/payments',  icon: <CreditCard className="h-5 w-5" />, module: 'payments' },
  { label: 'Reports',   path: '/reports',   icon: <BarChart3 className="h-5 w-5" />,  module: 'reports' },
  { label: 'Roles',     path: '/roles',     icon: <Shield className="h-5 w-5" />,     module: 'roles' },
  { label: 'Settings',  path: '/settings',  icon: <Settings className="h-5 w-5" />,   module: 'settings' },
]

const PRIMARY_LIMIT = 4

export function BottomNav() {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { canAccess } = usePermission()
  const [overflowOpen, setOverflowOpen] = useState(false)

  const accessibleItems = ALL_NAV_ITEMS.filter((item) => canAccess(item.module))
  const primaryItems = accessibleItems.slice(0, PRIMARY_LIMIT)
  const overflowItems = accessibleItems.slice(PRIMARY_LIMIT)
  const hasOverflow = overflowItems.length > 0

  const handleLogout = () => {
    logout()
    navigate('/login')
    setOverflowOpen(false)
  }

  return (
    <>
      {/* Backdrop for overflow sheet */}
      {overflowOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20"
          onClick={() => setOverflowOpen(false)}
        />
      )}

      {/* Overflow "More" sheet — slides up */}
      {overflowOpen && (
        <div className="fixed bottom-16 left-0 right-0 z-40 bg-white border-t border-slate-200 rounded-t-2xl shadow-xl px-4 py-4 space-y-1 animate-in slide-in-from-bottom-4">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide px-2 mb-3">More</p>
          {overflowItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setOverflowOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100'
                )
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign out</span>
          </button>
        </div>
      )}

      {/* Bottom bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 flex items-stretch h-16 md:hidden safe-bottom">
        {primaryItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors pt-1',
                isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn(
                  'flex items-center justify-center h-7 w-7 rounded-xl transition-colors',
                  isActive && 'bg-blue-50'
                )}>
                  {item.icon}
                </span>
                <span className="truncate max-w-[3rem]">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}

        {hasOverflow && (
          <button
            onClick={() => setOverflowOpen((v) => !v)}
            className={cn(
              'flex-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors pt-1',
              overflowOpen ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
            )}
          >
            <span className={cn(
              'flex items-center justify-center h-7 w-7 rounded-xl transition-colors',
              overflowOpen && 'bg-blue-50'
            )}>
              <MoreHorizontal className="h-5 w-5" />
            </span>
            <span>More</span>
          </button>
        )}
      </nav>
    </>
  )
}
