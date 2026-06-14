import { useState } from 'react'
import { type ColumnDef } from '@tanstack/react-table'
import { Plus, Printer, MessageCircle, IndianRupee } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  selectFilteredPayments,
  selectTodayRevenue,
  selectMonthRevenue,
  selectPendingPayments,
  selectPaymentFilters,
  recordPayment,
  issueRefund,
  setPaymentFilters,
} from '@/store/slices/paymentSlice'
import { selectAllCustomers } from '@/store/slices/customerSlice'
import { selectCurrentUser } from '@/store/slices/authSlice'
import { showToast } from '@/store/slices/uiSlice'
import { paymentSchema, type PaymentFormData } from '@/lib/validators'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Badge, PaymentStatusBadge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { DataTable } from '@/components/ui/DataTable'
import { RoleGuard } from '@/components/ui/RoleGuard'
import { KPICard } from '@/components/ui/Card'
import { formatCurrency, formatDateTime, generateId, generateReceiptNumber } from '@/lib/utils'
import type { Payment } from '@/types'
import { DEFAULT_APP_SETTINGS } from '@/lib/mockData'

// ─── Receipt View ─────────────────────────────────────────────────────────────
function ReceiptView({ payment, customerName, onClose }: {
  payment: Payment
  customerName: string
  onClose: () => void
}) {
  const biz = DEFAULT_APP_SETTINGS.business

  const handleWhatsApp = () => {
    const customer = customerName
    const text = encodeURIComponent(
      `Hi ${customer}!\nReceipt for ${payment.serviceName ?? 'Car Wash'} – Amount: ₹${payment.amount}.\nReceipt #: ${payment.receiptNumber}\nThank you! – ${biz.shopName}`
    )
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const discountAmt = payment.discount
    ? payment.discount.type === 'percent'
      ? Math.round((payment.amount * payment.discount.value) / (100 - payment.discount.value))
      : payment.discount.value
    : 0

  const subtotal = payment.amount + discountAmt

  return (
    <Modal open onClose={onClose} title="Payment Receipt" size="sm">
      <div id="receipt-content" className="space-y-4">
        {/* Header */}
        <div className="text-center border-b border-slate-200 pb-4">
          <h2 className="text-lg font-bold text-slate-900">{biz.shopName}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{biz.address}</p>
          <p className="text-xs text-slate-500">{biz.phone}</p>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Receipt #</span>
            <span className="font-medium text-slate-900">{payment.receiptNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Date</span>
            <span className="text-slate-700">{formatDateTime(payment.paidAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Customer</span>
            <span className="text-slate-700">{customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Service</span>
            <span className="text-slate-700">{payment.serviceName ?? 'Car Wash'}</span>
          </div>
        </div>

        {/* Amounts */}
        <div className="border-t border-dashed border-slate-300 pt-3 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {discountAmt > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount ({payment.discount?.reason})</span>
              <span>-{formatCurrency(discountAmt)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-2">
            <span>Total</span>
            <span>{formatCurrency(payment.amount)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Payment Method</span>
            <span className="capitalize">{payment.method}</span>
          </div>
          {payment.transactionRef && (
            <div className="flex justify-between text-slate-500">
              <span>Ref #</span>
              <span className="font-mono text-xs">{payment.transactionRef}</span>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 border-t border-slate-200 pt-3">
          Thank you for choosing {biz.shopName}! 🌟
        </p>
      </div>

      <div className="flex gap-3 pt-4 border-t border-slate-100 mt-4">
        <Button
          variant="secondary"
          icon={<Printer className="h-4 w-4" />}
          onClick={() => window.print()}
          className="flex-1"
        >
          Print
        </Button>
        <Button
          variant="secondary"
          icon={<MessageCircle className="h-4 w-4 text-green-600" />}
          onClick={handleWhatsApp}
          className="flex-1"
        >
          WhatsApp
        </Button>
        <Button onClick={onClose} className="flex-1">Done</Button>
      </div>
    </Modal>
  )
}

// ─── Collect Payment Modal ─────────────────────────────────────────────────────
function CollectPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dispatch = useAppDispatch()
  const customers = useAppSelector(selectAllCustomers)
  const currentUser = useAppSelector(selectCurrentUser)
  const [newPayment, setNewPayment] = useState<Payment | null>(null)
  const [customerName, setCustomerName] = useState('')

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: { method: 'cash', amount: 0 },
  })

  const method = watch('method')
  const discountType = watch('discountType')

  const handleClose = () => {
    reset()
    setNewPayment(null)
    onClose()
  }

  const onSubmit = (data: PaymentFormData) => {
    const customer = customers.find((c) => c.id === data.customerId)
    const payment: Payment = {
      id: generateId(),
      customerId: data.customerId,
      amount: data.amount,
      method: data.method,
      status: 'completed',
      paidAt: new Date().toISOString(),
      receiptNumber: generateReceiptNumber(),
      collectedBy: currentUser?.id ?? 'unknown',
      transactionRef: data.transactionRef,
      ...(data.discountType && data.discountValue && {
        discount: {
          type: data.discountType,
          value: data.discountValue,
          reason: data.discountReason ?? 'Discount',
        },
      }),
    }

    dispatch(recordPayment(payment))
    dispatch(showToast({ variant: 'success', title: 'Payment recorded', description: `${generateReceiptNumber()} issued` }))
    setCustomerName(customer?.name ?? 'Customer')
    setNewPayment(payment)
  }

  if (newPayment) {
    return (
      <ReceiptView
        payment={newPayment}
        customerName={customerName}
        onClose={handleClose}
      />
    )
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Collect Payment"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>Record Payment</Button>
        </>
      }
    >
      <form className="space-y-4">
        <Select label="Customer *" error={errors.customerId?.message} {...register('customerId')}>
          <option value="">Select customer…</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name} – {c.phone}</option>
          ))}
        </Select>

        <Input
          label="Amount (₹) *"
          type="number"
          placeholder="499"
          error={errors.amount?.message}
          leftIcon={<IndianRupee className="h-4 w-4" />}
          {...register('amount', { valueAsNumber: true })}
        />

        {/* Payment method */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Payment Method *</label>
          <div className="grid grid-cols-4 gap-2">
            {(['cash', 'card', 'upi', 'wallet'] as const).map((m) => (
              <label key={m} className="cursor-pointer">
                <input type="radio" value={m} className="sr-only" {...register('method')} />
                <div className={`p-3 border-2 rounded-lg text-center text-sm font-medium transition-all ${
                  method === m ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </div>
              </label>
            ))}
          </div>
        </div>

        {(method === 'card' || method === 'upi') && (
          <Input
            label="Transaction Reference"
            placeholder="TXN123456789"
            {...register('transactionRef')}
          />
        )}

        {/* Discount */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
          <p className="text-sm font-medium text-slate-700">Discount (optional)</p>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" {...register('discountType')}>
              <option value="">None</option>
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat (₹)</option>
            </Select>
            {discountType && (
              <Input
                label={discountType === 'percent' ? 'Discount %' : 'Discount ₹'}
                type="number"
                placeholder={discountType === 'percent' ? '10' : '100'}
                {...register('discountValue', { valueAsNumber: true })}
              />
            )}
          </div>
          {discountType && (
            <Input label="Reason" placeholder="Loyalty discount, promotion…" {...register('discountReason')} />
          )}
        </div>
      </form>
    </Modal>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export function Payments() {
  const dispatch = useAppDispatch()
  const payments = useAppSelector(selectFilteredPayments)
  const filters = useAppSelector(selectPaymentFilters)
  const todayRevenue = useAppSelector(selectTodayRevenue)
  const monthRevenue = useAppSelector(selectMonthRevenue)
  const pending = useAppSelector(selectPendingPayments)
  const customers = useAppSelector(selectAllCustomers)
  const [collectOpen, setCollectOpen] = useState(false)
  const [receiptPayment, setReceiptPayment] = useState<Payment | null>(null)

  const getCustomerName = (id: string) => customers.find((c) => c.id === id)?.name ?? 'Unknown'

  const refundCount = payments.filter((p) => p.status === 'refunded').length
  const refundTotal = payments.filter((p) => p.status === 'refunded').reduce((s, p) => s + p.amount, 0)

  const columns: ColumnDef<Payment>[] = [
    {
      header: 'Receipt #',
      accessorKey: 'receiptNumber',
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.receiptNumber}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerId',
      cell: ({ row }) => <span className="font-medium">{getCustomerName(row.original.customerId)}</span>,
    },
    {
      header: 'Service',
      accessorKey: 'serviceName',
      cell: ({ row }) => <span className="text-slate-600">{row.original.serviceName ?? '—'}</span>,
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      cell: ({ row }) => <span className="font-semibold">{formatCurrency(row.original.amount)}</span>,
    },
    {
      header: 'Method',
      accessorKey: 'method',
      cell: ({ row }) => <Badge variant="outline">{row.original.method.toUpperCase()}</Badge>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
    },
    {
      header: 'Date',
      accessorKey: 'paidAt',
      cell: ({ row }) => <span className="text-sm text-slate-500">{formatDateTime(row.original.paidAt)}</span>,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setReceiptPayment(row.original) }}
            className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
          >
            Receipt
          </button>
          {row.original.status === 'completed' && (
            <RoleGuard module="payments" action="edit">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  dispatch(issueRefund(row.original.id))
                  dispatch(showToast({ variant: 'info', title: 'Refund issued', description: row.original.receiptNumber }))
                }}
                className="px-2 py-1 text-xs text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                Refund
              </button>
            </RoleGuard>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard
          title="Today's Revenue"
          value={formatCurrency(todayRevenue)}
          icon={<IndianRupee className="h-6 w-6 text-blue-600" />}
          iconBg="bg-blue-50"
        />
        <KPICard
          title="This Month"
          value={formatCurrency(monthRevenue)}
          icon={<IndianRupee className="h-6 w-6 text-green-600" />}
          iconBg="bg-green-50"
        />
        <KPICard
          title="Pending"
          value={`${pending.length} payments`}
          subtitle={formatCurrency(pending.reduce((s, p) => s + p.amount, 0))}
          icon={<IndianRupee className="h-6 w-6 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <KPICard
          title="Refunds"
          value={refundCount}
          subtitle={formatCurrency(refundTotal)}
          icon={<IndianRupee className="h-6 w-6 text-red-600" />}
          iconBg="bg-red-50"
        />
      </div>

      {/* Filters + action */}
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          type="date"
          value={filters.dateFrom}
          onChange={(e) => dispatch(setPaymentFilters({ dateFrom: e.target.value }))}
          className="w-36"
        />
        <Input
          type="date"
          value={filters.dateTo}
          onChange={(e) => dispatch(setPaymentFilters({ dateTo: e.target.value }))}
          className="w-36"
        />
        <Select
          value={filters.method}
          onChange={(e) => dispatch(setPaymentFilters({ method: e.target.value }))}
          className="w-32"
        >
          <option value="all">All Methods</option>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
          <option value="upi">UPI</option>
          <option value="wallet">Wallet</option>
        </Select>
        <Select
          value={filters.status}
          onChange={(e) => dispatch(setPaymentFilters({ status: e.target.value }))}
          className="w-32"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="refunded">Refunded</option>
        </Select>
        <div className="flex-1" />
        <RoleGuard module="payments" action="create">
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCollectOpen(true)}>
            Collect Payment
          </Button>
        </RoleGuard>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={payments}
        emptyTitle="No payments found"
        emptyDescription="Adjust filters or record a new payment."
      />

      <CollectPaymentModal open={collectOpen} onClose={() => setCollectOpen(false)} />

      {receiptPayment && (
        <ReceiptView
          payment={receiptPayment}
          customerName={getCustomerName(receiptPayment.customerId)}
          onClose={() => setReceiptPayment(null)}
        />
      )}
    </div>
  )
}
