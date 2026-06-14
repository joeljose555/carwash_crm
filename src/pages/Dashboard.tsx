import { useState } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { IndianRupee, Car, Users, Clock, TrendingUp, Package, AlertTriangle, UserPlus } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectTodayRevenue, selectMonthRevenue, selectDailyRevenue, selectRevenueByMethod, selectPendingPayments } from '@/store/slices/paymentSlice'
import { selectAllCustomers } from '@/store/slices/customerSlice'
import { selectStaffOnShiftToday, selectAllStaff } from '@/store/slices/staffSlice'
import { selectLowStockAlerts } from '@/store/slices/inventorySlice'
import { selectCurrentUser } from '@/store/slices/authSlice'
import { KPICard } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AddCustomerModal } from '@/components/customers/AddCustomerModal'
import { WashBoard } from '@/components/washboard/WashBoard'
import { formatCurrency, formatDate, timeAgo } from '@/lib/utils'

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899']

export function Dashboard() {
  const currentUser = useAppSelector(selectCurrentUser)

  // Non-owners see the live wash board instead of the revenue dashboard
  if (!currentUser?.isOwner) {
    return <WashBoard />
  }

  return <OwnerDashboard />
}

function OwnerDashboard() {
  const [addCustomerOpen, setAddCustomerOpen] = useState(false)

  const todayRevenue = useAppSelector(selectTodayRevenue)
  const monthRevenue = useAppSelector(selectMonthRevenue)
  const dailyRevenue = useAppSelector(selectDailyRevenue)
  const revenueByMethod = useAppSelector(selectRevenueByMethod)
  const pendingPayments = useAppSelector(selectPendingPayments)
  const customers = useAppSelector(selectAllCustomers)
  const staffOnShift = useAppSelector(selectStaffOnShiftToday)
  const allStaff = useAppSelector(selectAllStaff)
  const lowStockAlerts = useAppSelector(selectLowStockAlerts)

  const recentCustomers = [...customers]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  // Staff washes chart data
  const staffWashData = allStaff
    .filter((s) => s.status === 'active')
    .map((s) => ({
      name: s.name.split(' ')[0],
      washes: s.performanceMetrics.totalWashesThisMonth,
    }))

  const chartRevenue = dailyRevenue.slice(-14).map((d) => ({
    date: formatDate(d.date, 'dd MMM'),
    amount: d.amount,
  }))

  return (
    <div className="space-y-6">
      {/* Quick-action banner — visible to all users */}
      <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl px-4 sm:px-6 py-3 sm:py-4 shadow-sm gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-white text-sm sm:text-base">Walk-in customer?</p>
          <p className="text-blue-100 text-xs sm:text-sm mt-0.5 hidden sm:block">Register them in under a minute.</p>
        </div>
        <Button
          onClick={() => setAddCustomerOpen(true)}
          className="bg-white !text-blue-700 hover:bg-blue-50 border-0 shrink-0 text-xs sm:text-sm"
          icon={<UserPlus className="h-4 w-4" />}
        >
          <span className="hidden sm:inline">New Customer</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <KPICard
          title="Today's Revenue"
          value={formatCurrency(todayRevenue)}
          subtitle={`${formatCurrency(monthRevenue)} this month`}
          icon={<IndianRupee className="h-6 w-6 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <KPICard
          title="Active Staff"
          value={staffOnShift.length}
          subtitle={`${allStaff.filter(s => s.status === 'active').length} total active`}
          icon={<Users className="h-6 w-6 text-green-600" />}
          iconBg="bg-green-50"
        />
        <KPICard
          title="Pending Payments"
          value={pendingPayments.length}
          subtitle={formatCurrency(pendingPayments.reduce((s, p) => s + p.amount, 0)) + ' outstanding'}
          icon={<Clock className="h-6 w-6 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <KPICard
          title="Total Customers"
          value={customers.length}
          subtitle={`${customers.filter(c => c.tags.includes('New')).length} new this month`}
          icon={<Car className="h-6 w-6 text-purple-600" />}
          iconBg="bg-purple-50"
        />
      </div>

      {/* Charts + Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Revenue trend */}
        <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Revenue Trend</h2>
              <p className="text-xs text-slate-400">Last 14 days</p>
            </div>
            <TrendingUp className="h-5 w-5 text-blue-500" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
              <Line
                type="monotone"
                dataKey="amount"
                stroke="#2563EB"
                strokeWidth={2}
                dot={false}
                name="Revenue"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Activity feed */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {lowStockAlerts.slice(0, 2).map((item) => (
              <div key={item.id} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </div>
                <div>
                  <p className="text-sm text-slate-800 font-medium">{item.name} low stock</p>
                  <p className="text-xs text-slate-400">{item.currentStock} {item.unit} remaining</p>
                </div>
              </div>
            ))}
            {pendingPayments.slice(0, 2).map((p) => (
              <div key={p.id} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                  <Clock className="h-4 w-4 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-slate-800 font-medium">Payment pending</p>
                  <p className="text-xs text-slate-400">{formatCurrency(p.amount)} · {p.receiptNumber}</p>
                </div>
              </div>
            ))}
            {recentCustomers.slice(0, 3).map((c) => (
              <div key={c.id} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-slate-800 font-medium">{c.name} registered</p>
                  <p className="text-xs text-slate-400">{timeAgo(c.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Staff performance */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Staff Washes This Month</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={staffWashData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="washes" fill="#2563EB" radius={[4, 4, 0, 0]} name="Washes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Payment methods */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Payment Methods</h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie
                  data={revenueByMethod.filter((r) => r.amount > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  dataKey="amount"
                  nameKey="method"
                >
                  {revenueByMethod.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {revenueByMethod.map((item, i) => (
                <div key={item.method} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                    <span className="capitalize text-slate-700">{item.method}</span>
                  </div>
                  <span className="font-medium text-slate-900">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AddCustomerModal open={addCustomerOpen} onClose={() => setAddCustomerOpen(false)} />

      {/* Low stock strip */}
      {lowStockAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <h3 className="font-semibold text-red-800">Low Stock Alerts</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockAlerts.map((item) => (
              <div key={item.id} className="flex items-center gap-2 bg-white border border-red-200 rounded-lg px-3 py-1.5 text-sm">
                <Package className="h-4 w-4 text-red-400" />
                <span className="text-slate-700">{item.name}</span>
                <span className="text-red-600 font-medium">{item.currentStock}/{item.minStockLevel} {item.unit}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
