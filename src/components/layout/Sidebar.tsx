import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CreditCard,
  BarChart3,
  Settings,
  Shield,
  Droplets,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/useAuth'
import { usePermission } from '@/hooks/usePermission'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleSidebar, selectSidebarOpen } from '@/store/slices/uiSlice'
import { selectAllRoles } from '@/store/slices/roleSlice'
import { Avatar } from '@/components/ui/Avatar'
import type { PermissionModule } from '@/types'

interface NavItem {
  label: string
  path: string
  icon: React.ReactNode
  module: PermissionModule
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="h-5 w-5" />, module: 'dashboard' },
  { label: 'Customers', path: '/customers', icon: <Users className="h-5 w-5" />, module: 'customers' },
  { label: 'Staff', path: '/staff', icon: <UserCheck className="h-5 w-5" />, module: 'staff' },
  { label: 'Payments', path: '/payments', icon: <CreditCard className="h-5 w-5" />, module: 'payments' },
  { label: 'Reports', path: '/reports', icon: <BarChart3 className="h-5 w-5" />, module: 'reports' },
  { label: 'Roles', path: '/roles', icon: <Shield className="h-5 w-5" />, module: 'roles' },
  { label: 'Settings', path: '/settings', icon: <Settings className="h-5 w-5" />, module: 'settings' },
]

export function Sidebar() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const open = useAppSelector(selectSidebarOpen)
  const { user, logout } = useAuth()
  const { canAccess } = usePermission()
  const roles = useAppSelector(selectAllRoles)

  const userRole = roles.find((r) => r.id === user?.roleId)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen bg-white border-r border-slate-200 transition-all duration-300 shrink-0',
        open ? 'w-60' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-slate-100', !open && 'justify-center')}>
        <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
          <Droplets className="h-5 w-5 text-white" />
        </div>
        {open && (
          <div className="overflow-hidden">
            <p className="font-bold text-slate-900 text-sm leading-tight truncate">SparkleWash</p>
            <p className="text-xs text-slate-400">Car Spa</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.filter((item) => canAccess(item.module)).map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                'group',
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                !open && 'justify-center'
              )
            }
            title={!open ? item.label : undefined}
          >
            {item.icon}
            {open && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className={cn('border-t border-slate-100 p-3', !open && 'flex flex-col items-center')}>
        {user && (
          <div className={cn('flex items-center gap-3', !open && 'flex-col')}>
            <Avatar name={user.name} size="md" />
            {open && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">{userRole?.name ?? 'Owner'}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Toggle button */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="absolute -right-3 top-20 h-6 w-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-all z-10"
      >
        {open ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
    </aside>
  )
}
