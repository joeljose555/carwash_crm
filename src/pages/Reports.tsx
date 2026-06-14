import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { Download, FileText } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectAllPayments, selectRevenueByMethod } from '@/store/slices/paymentSlice'
import { selectAllCustomers } from '@/store/slices/customerSlice'
import { selectAllStaff } from '@/store/slices/staffSlice'
import { selectAllItems } from '@/store/slices/inventorySlice'
import { Button } from '@/components/ui/Button'
import { RoleGuard } from '@/components/ui/RoleGuard'
import { formatCurrency, formatDate } from '@/lib/utils'

const PRESETS = ['Today', 'This Week', 'This Month', 'Last Month', 'All Time']
const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899']

function getDateRange(preset: string): { from: string; to: string } {
  const now = new Date()
  const today = now.toISOString().split('T')[0]

  switch (preset) {
    case 'Today':
      return { from: today, to: today }
    case 'This Week': {
      const d = new Date(now)
      d.setDate(d.getDate() - d.getDay())
      return { from: d.toISOString().split('T')[0], to: today }
    }
    case 'This Month':
      return { from: `${today.slice(0, 7)}-01`, to: today }
    case 'Last Month': {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const last = new Date(now.getFullYear(), now.getMonth(), 0)
      return { from: d.toISOString().split('T')[0], to: last.toISOString().split('T')[0] }
    }
    default:
      return { from: '2020-01-01', to: today }
  }
}

export function Reports() {
  const [preset, setPreset] = useState('This Month')
  const payments = useAppSelector(selectAllPayments)
  const customers = useAppSelector(selectAllCustomers)
  const staff = useAppSelector(selectAllStaff)
  const inventory = useAppSelector(selectAllItems)
  const revenueByMethod = useAppSelector(selectRevenueByMethod)

  const { from, to } = getDateRange(preset)

  const filtered = useMemo(
    () =>
      payments.filter(
        (p) => p.status === 'completed' && p.paidAt >= from && p.paidAt <= to + 'T23:59:59'
      ),
    [payments, from, to]
  )

  const totalRevenue = filtered.reduce((s, p) => s + p.amount, 0)
  const avgTicket = filtered.length ? Math.round(totalRevenue / filtered.length) : 0

  // Daily revenue for chart
  const dailyData: Record<string, number> = {}
  filtered.forEach((p) => {
    const day = p.paidAt.split('T')[0]
    dailyData[day] = (dailyData[day] ?? 0) + p.amount
  })
  const dailyChart = Object.entries(dailyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date: formatDate(date, 'dd MMM'), amount }))

  // New vs returning customers
  const newCustomers = customers.filter((c) => c.createdAt >= from && c.createdAt <= to + 'T23:59:59').length
  const returningCustomers = customers.filter((c) => c.totalVisits > 1).length

  // Top customers
  const topCustomers = [...customers]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5)

  // Staff leaderboard
  const staffLeaderboard = [...staff]
    .filter((s) => s.status === 'active')
    .sort((a, b) => b.performanceMetrics.totalWashesThisMonth - a.performanceMetrics.totalWashesThisMonth)

  // Inventory consumption
  const inventoryConsumption = inventory
    .filter((i) => i.usagePerWash !== undefined)
    .map((i) => ({
      name: i.name,
      consumed: Math.round((i.usagePerWash ?? 0) * filtered.length),
      unit: i.unit,
      cost: Math.round((i.usagePerWash ?? 0) * filtered.length * i.costPerUnit),
    }))

  const exportCSV = () => {
    const rows = [
      ['Receipt #', 'Amount', 'Method', 'Service', 'Date'],
      ...filtered.map((p) => [p.receiptNumber, p.amount, p.method, p.serviceName ?? '', p.paidAt.split('T')[0]]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payments_${from}_${to}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setPreset(p)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                preset === p
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <RoleGuard module="reports" action="export">
            <Button variant="outline" icon={<Download className="h-4 w-4" />} onClick={exportCSV}>
              Export CSV
            </Button>
            <Button variant="outline" icon={<FileText className="h-4 w-4" />} onClick={() => window.print()}>
              Export PDF
            </Button>
          </RoleGuard>
        </div>
      </div>

      {/* Revenue Overview */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Revenue Overview — {preset}</h2>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
          {[
            { label: 'Total Revenue', value: formatCurrency(totalRevenue) },
            { label: 'Transactions', value: filtered.length },
            { label: 'Avg. Ticket Size', value: formatCurrency(avgTicket) },
            { label: 'New Customers', value: newCustomers },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
        {dailyChart.length > 0 && (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
              <Line type="monotone" dataKey="amount" stroke="#2563EB" strokeWidth={2} dot={false} name="Revenue" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Staff Leaderboard */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Staff Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-1 text-xs text-slate-500 font-medium">#</th>
                  <th className="text-left py-2 text-xs text-slate-500 font-medium">Name</th>
                  <th className="text-right py-2 text-xs text-slate-500 font-medium">Washes</th>
                  <th className="text-right py-2 text-xs text-slate-500 font-medium">Avg Time</th>
                  <th className="text-right py-2 text-xs text-slate-500 font-medium">Rating</th>
                </tr>
              </thead>
              <tbody>
                {staffLeaderboard.map((s, i) => (
                  <tr key={s.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 px-1 font-bold text-slate-400">#{i + 1}</td>
                    <td className="py-2.5 font-medium text-slate-800">{s.name}</td>
                    <td className="py-2.5 text-right">{s.performanceMetrics.totalWashesThisMonth}</td>
                    <td className="py-2.5 text-right text-slate-500">{s.performanceMetrics.avgWashTime}m</td>
                    <td className="py-2.5 text-right text-amber-600 font-medium">★ {s.performanceMetrics.customerRating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer Insights */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Customer Insights</h2>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-blue-700">{newCustomers}</p>
              <p className="text-sm text-blue-600">New Customers</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-2xl font-bold text-green-700">{returningCustomers}</p>
              <p className="text-sm text-green-600">Returning</p>
            </div>
          </div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Top Customers by Spend</h3>
          <div className="space-y-2">
            {topCustomers.map((c, i) => (
              <div key={c.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono text-xs w-5">#{i + 1}</span>
                  <span className="text-slate-800 font-medium">{c.name}</span>
                </div>
                <span className="font-semibold text-slate-900">{formatCurrency(c.totalSpent)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory Consumption */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Inventory Consumption</h2>
          <div className="space-y-2">
            {inventoryConsumption.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm border-b border-slate-100 pb-2 last:border-0">
                <span className="text-slate-700">{item.name}</span>
                <div className="flex items-center gap-4">
                  <span className="text-slate-500">{item.consumed} {item.unit}</span>
                  <span className="font-medium text-slate-900">{formatCurrency(item.cost)}</span>
                </div>
              </div>
            ))}
            {inventoryConsumption.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No consumption data available</p>
            )}
          </div>
        </div>

        {/* Payment method chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Revenue by Payment Method</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueByMethod.filter((r) => r.amount > 0)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="method" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip formatter={(v: unknown) => formatCurrency(v as number)} />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]} name="Revenue">
                {revenueByMethod.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
