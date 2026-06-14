import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, LogOut, User, ChevronDown, Droplets } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAppSelector } from '@/store/hooks'
import { selectLowStockAlerts } from '@/store/slices/inventorySlice'
import { selectPendingPayments } from '@/store/slices/paymentSlice'
import { selectAllRoles } from '@/store/slices/roleSlice'
import { Avatar } from '@/components/ui/Avatar'
import { cn, formatCurrency } from '@/lib/utils'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/customers': 'Customers',
  '/staff': 'Staff',
  '/payments': 'Payments',
  '/reports': 'Reports',
  '/roles': 'Role Management',
  '/settings': 'Settings',
}

export function TopBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const lowStock = useAppSelector(selectLowStockAlerts)
  const pendingPayments = useAppSelector(selectPendingPayments)
  const roles = useAppSelector(selectAllRoles)

  const userRole = roles.find((r) => r.id === user?.roleId)
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'SparkleWash'
  const totalNotifs = lowStock.length + pendingPayments.length

  const handleLogout = () => {
    logout()
    navigate('/login')
    setDropdownOpen(false)
  }

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-5 shrink-0 z-20">
      {/* Left: logo (mobile) + page title */}
      <div className="flex items-center gap-3">
        {/* App logo — only visible on mobile (no sidebar) */}
        <div className="flex md:hidden items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0">
            <Droplets className="h-4 w-4 text-white" />
          </div>
        </div>
        <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate max-w-[9rem] sm:max-w-none">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setDropdownOpen(false) }}
            className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <Bell className="h-5 w-5" />
            {totalNotifs > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                {totalNotifs > 9 ? '9+' : totalNotifs}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="font-semibold text-slate-900 text-sm">Notifications</p>
                </div>
                <div className="max-h-64 sm:max-h-72 overflow-y-auto">
                  {pendingPayments.length > 0 && (
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-2">
                        Pending Payments
                      </p>
                      {pendingPayments.slice(0, 3).map((p) => (
                        <div key={p.id} className="flex items-center justify-between text-sm py-1">
                          <span className="text-slate-700">Receipt #{p.receiptNumber.split('-').pop()}</span>
                          <span className="font-medium text-slate-900">{formatCurrency(p.amount)}</span>
                        </div>
                      ))}
                      {pendingPayments.length > 3 && (
                        <p className="text-xs text-slate-400 mt-1">+{pendingPayments.length - 3} more</p>
                      )}
                    </div>
                  )}
                  {lowStock.length > 0 && (
                    <div className="px-4 py-3">
                      <p className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-2">
                        Low Stock Alerts
                      </p>
                      {lowStock.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm py-1">
                          <span className="text-slate-700">{item.name}</span>
                          <span className="text-red-600 font-medium">{item.currentStock} {item.unit}</span>
                        </div>
                      ))}
                      {lowStock.length > 3 && (
                        <p className="text-xs text-slate-400 mt-1">+{lowStock.length - 3} more items</p>
                      )}
                    </div>
                  )}
                  {totalNotifs === 0 && (
                    <div className="px-4 py-6 text-center text-sm text-slate-400">
                      All caught up! No notifications.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => { setDropdownOpen(!dropdownOpen); setNotifOpen(false) }}
              className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 pr-2 sm:pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <Avatar name={user.name} size="sm" />
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-slate-900 leading-tight">{user.name}</p>
                <p className="text-xs text-slate-400 leading-tight">{userRole?.name ?? 'Owner'}</p>
              </div>
              <ChevronDown className={cn('h-4 w-4 text-slate-400 transition-transform', dropdownOpen && 'rotate-180')} />
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-medium text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{userRole?.name ?? 'Owner'}</p>
                  </div>
                  <div className="py-1">
                    <button
                      onClick={() => { navigate('/settings'); setDropdownOpen(false) }}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User className="h-4 w-4" />
                      Profile & Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
