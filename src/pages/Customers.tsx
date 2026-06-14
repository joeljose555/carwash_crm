import { useState } from 'react'
import { UserPlus, ChevronDown, ChevronUp, Phone, Mail, MessageCircle, Car, Star, Trash2 } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectFilteredCustomers, selectSearchQuery, selectCustomerFilters, setSearch, setFilter, deleteCustomer } from '@/store/slices/customerSlice'
import { showToast } from '@/store/slices/uiSlice'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { SearchInput } from '@/components/ui/SearchInput'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmModal } from '@/components/ui/Modal'
import { RoleGuard } from '@/components/ui/RoleGuard'
import { AddCustomerModal } from '@/components/customers/AddCustomerModal'
import { formatCurrency, formatDate, getLoyaltyTier, timeAgo } from '@/lib/utils'
import type { Customer } from '@/types'

function CustomerCard({ customer }: { customer: Customer }) {
  const dispatch = useAppDispatch()
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const tier = getLoyaltyTier(customer.loyaltyPoints)
  const primaryVehicle = customer.vehicles[0]

  const handleWhatsApp = () => {
    const phone = customer.phone.replace(/\D/g, '')
    window.open(`https://wa.me/91${phone}`, '_blank')
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-slate-300 hover:shadow-sm transition-all">
        {/* Collapsed view */}
        <div className="flex items-center gap-4 p-4">
          <Avatar name={customer.name} size="lg" />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-slate-900">{customer.name}</p>
              {customer.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant={tag === 'VIP' ? 'info' : tag === 'New' ? 'success' : 'default'}
                  size="sm"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-0.5 text-sm text-slate-500 flex-wrap">
              <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</span>
              {customer.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{customer.email}</span>}
            </div>
            {primaryVehicle && (
              <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                <Car className="h-3.5 w-3.5" />
                {primaryVehicle.year} {primaryVehicle.make} {primaryVehicle.model} · {primaryVehicle.licensePlate}
                {customer.vehicles.length > 1 && (
                  <span className="text-blue-500">+{customer.vehicles.length - 1} more</span>
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {customer.whatsappEnabled && (
              <button
                onClick={handleWhatsApp}
                title="Send WhatsApp"
                className="p-2 rounded-lg text-green-500 hover:bg-green-50 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            )}
            <RoleGuard module="customers" action="delete">
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </RoleGuard>
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Expanded view */}
        {expanded && (
          <div className="border-t border-slate-100 px-4 py-4 bg-slate-50/50 space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                <p className="text-xl font-bold text-slate-900">{customer.totalVisits}</p>
                <p className="text-xs text-slate-500">Total Visits</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                <p className="text-xl font-bold text-slate-900">{formatCurrency(customer.totalSpent)}</p>
                <p className="text-xs text-slate-500">Total Spent</p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-slate-200 text-center">
                <div className="flex items-center justify-center gap-1">
                  <Star className="h-4 w-4" style={{ color: tier.color }} />
                  <p className="text-xl font-bold" style={{ color: tier.color }}>{customer.loyaltyPoints}</p>
                </div>
                <p className="text-xs text-slate-500">{tier.label} Tier</p>
              </div>
            </div>

            {/* Vehicles */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Vehicles</p>
              <div className="space-y-2">
                {customer.vehicles.map((v) => (
                  <div key={v.id} className="bg-white border border-slate-200 rounded-lg p-3 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
                      <Car className="h-5 w-5 text-slate-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 text-sm">{v.year} {v.make} {v.model}</p>
                      <p className="text-xs text-slate-500">{v.licensePlate} · {v.color} · {v.vehicleType}</p>
                    </div>
                    <Badge variant="default">{v.washHistory.length} washes</Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Wash history */}
            {customer.vehicles.flatMap((v) => v.washHistory).length > 0 && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Recent Washes</p>
                <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50">
                        <th className="text-left px-3 py-2 text-xs text-slate-500 font-medium">Date</th>
                        <th className="text-left px-3 py-2 text-xs text-slate-500 font-medium">Package</th>
                        <th className="text-left px-3 py-2 text-xs text-slate-500 font-medium">Staff</th>
                        <th className="text-right px-3 py-2 text-xs text-slate-500 font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customer.vehicles
                        .flatMap((v) => v.washHistory)
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .slice(0, 5)
                        .map((wh) => (
                          <tr key={wh.id} className="border-b border-slate-50 last:border-0">
                            <td className="px-3 py-2 text-slate-600">{formatDate(wh.date)}</td>
                            <td className="px-3 py-2 text-slate-700 font-medium">{wh.packageName}</td>
                            <td className="px-3 py-2 text-slate-500">{wh.staffName}</td>
                            <td className="px-3 py-2 text-right font-medium text-slate-900">{formatCurrency(wh.amount)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {customer.notes && (
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notes</p>
                <p className="text-sm text-slate-700 bg-white rounded-lg border border-slate-200 p-3">{customer.notes}</p>
              </div>
            )}

            <p className="text-xs text-slate-400">
              Customer since {formatDate(customer.createdAt)} · {timeAgo(customer.createdAt)}
            </p>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          dispatch(deleteCustomer(customer.id))
          dispatch(showToast({ variant: 'success', title: 'Customer deleted' }))
          setConfirmDelete(false)
        }}
        title="Delete Customer"
        description={`Are you sure you want to delete ${customer.name}? This action cannot be undone.`}
      />
    </>
  )
}

export function Customers() {
  const dispatch = useAppDispatch()
  const customers = useAppSelector(selectFilteredCustomers)
  const searchQuery = useAppSelector(selectSearchQuery)
  const filters = useAppSelector(selectCustomerFilters)
  const [addOpen, setAddOpen] = useState(false)

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <SearchInput
          value={searchQuery}
          onChange={(v) => dispatch(setSearch(v))}
          placeholder="Search by name, phone, or plate…"
          className="flex-1 min-w-56"
        />
        <Select
          value={filters.tag}
          onChange={(e) => dispatch(setFilter({ tag: e.target.value }))}
          className="w-36"
        >
          <option value="all">All Customers</option>
          <option value="VIP">VIP</option>
          <option value="Fleet">Fleet</option>
          <option value="New">New</option>
          <option value="Regular">Regular</option>
        </Select>
        <Select
          value={filters.sortBy}
          onChange={(e) => dispatch(setFilter({ sortBy: e.target.value as never }))}
          className="w-40"
        >
          <option value="lastVisit">By Last Visit</option>
          <option value="name">By Name</option>
          <option value="totalSpent">By Total Spent</option>
        </Select>
        <RoleGuard module="customers" action="create">
          <Button icon={<UserPlus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
            Add Customer
          </Button>
        </RoleGuard>
      </div>

      {/* Count */}
      <p className="text-sm text-slate-500">
        Showing <strong>{customers.length}</strong> customer{customers.length !== 1 ? 's' : ''}
      </p>

      {/* List */}
      {customers.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-8 w-8" />}
          title="No customers found"
          description="Try adjusting your search or filters."
          action={{ label: 'Add Customer', onClick: () => setAddOpen(true) }}
        />
      ) : (
        <div className="space-y-3">
          {customers.map((c) => (
            <CustomerCard key={c.id} customer={c} />
          ))}
        </div>
      )}

      <AddCustomerModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
