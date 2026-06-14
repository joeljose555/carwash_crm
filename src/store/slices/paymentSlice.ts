import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { Payment } from '@/types'
import { MOCK_PAYMENTS } from '@/lib/mockData'

interface PaymentFilters {
  method: string
  status: string
  dateFrom: string
  dateTo: string
}

interface PaymentState {
  payments: Payment[]
  filters: PaymentFilters
  isLoading: boolean
}

const initialState: PaymentState = {
  payments: MOCK_PAYMENTS,
  filters: { method: 'all', status: 'all', dateFrom: '', dateTo: '' },
  isLoading: false,
}

const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    recordPayment(state, action: PayloadAction<Payment>) {
      state.payments.unshift(action.payload)
    },
    updatePayment(state, action: PayloadAction<Payment>) {
      const index = state.payments.findIndex((p) => p.id === action.payload.id)
      if (index !== -1) {
        state.payments[index] = action.payload
      }
    },
    issueRefund(state, action: PayloadAction<string>) {
      const payment = state.payments.find((p) => p.id === action.payload)
      if (payment) {
        payment.status = 'refunded'
      }
    },
    applyDiscount(
      state,
      action: PayloadAction<{
        paymentId: string
        discount: Payment['discount']
      }>
    ) {
      const payment = state.payments.find((p) => p.id === action.payload.paymentId)
      if (payment) {
        payment.discount = action.payload.discount
      }
    },
    setPaymentFilters(state, action: PayloadAction<Partial<PaymentFilters>>) {
      state.filters = { ...state.filters, ...action.payload }
    },
  },
})

export const { recordPayment, updatePayment, issueRefund, applyDiscount, setPaymentFilters } =
  paymentSlice.actions

// Selectors
export const selectAllPayments = (state: RootState) => state.payments.payments
export const selectPaymentFilters = (state: RootState) => state.payments.filters

export const selectPendingPayments = createSelector([selectAllPayments], (payments) =>
  payments.filter((p) => p.status === 'pending')
)

export const selectTodayRevenue = createSelector([selectAllPayments], (payments) => {
  const today = new Date().toISOString().split('T')[0]
  return payments
    .filter((p) => p.status === 'completed' && p.paidAt.startsWith(today))
    .reduce((sum, p) => sum + p.amount, 0)
})

export const selectMonthRevenue = createSelector([selectAllPayments], (payments) => {
  const month = new Date().toISOString().slice(0, 7)
  return payments
    .filter((p) => p.status === 'completed' && p.paidAt.startsWith(month))
    .reduce((sum, p) => sum + p.amount, 0)
})

export const selectRevenueByMethod = createSelector([selectAllPayments], (payments) => {
  const completed = payments.filter((p) => p.status === 'completed')
  const methods = ['cash', 'card', 'upi', 'wallet'] as const
  return methods.map((method) => ({
    method,
    amount: completed.filter((p) => p.method === method).reduce((sum, p) => sum + p.amount, 0),
    count: completed.filter((p) => p.method === method).length,
  }))
})

export const selectDailyRevenue = createSelector([selectAllPayments], (payments) => {
  const result: Record<string, number> = {}
  payments
    .filter((p) => p.status === 'completed')
    .forEach((p) => {
      const day = p.paidAt.split('T')[0]
      result[day] = (result[day] ?? 0) + p.amount
    })
  return Object.entries(result)
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-30)
})

export const selectFilteredPayments = createSelector(
  [selectAllPayments, selectPaymentFilters],
  (payments, filters) => {
    let result = [...payments]
    if (filters.method !== 'all') result = result.filter((p) => p.method === filters.method)
    if (filters.status !== 'all') result = result.filter((p) => p.status === filters.status)
    if (filters.dateFrom) result = result.filter((p) => p.paidAt >= filters.dateFrom)
    if (filters.dateTo) result = result.filter((p) => p.paidAt <= filters.dateTo + 'T23:59:59')
    return result.sort((a, b) => b.paidAt.localeCompare(a.paidAt))
  }
)

export default paymentSlice.reducer
