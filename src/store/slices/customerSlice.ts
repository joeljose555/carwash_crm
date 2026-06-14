import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { Customer, Vehicle } from '@/types'
import { MOCK_CUSTOMERS } from '@/lib/mockData'

interface CustomerFilters {
  tag: string
  sortBy: 'name' | 'lastVisit' | 'totalSpent'
}

interface CustomerState {
  customers: Customer[]
  selectedCustomerId: string | null
  searchQuery: string
  filters: CustomerFilters
  isLoading: boolean
}

const initialState: CustomerState = {
  customers: MOCK_CUSTOMERS,
  selectedCustomerId: null,
  searchQuery: '',
  filters: { tag: 'all', sortBy: 'lastVisit' },
  isLoading: false,
}

const customerSlice = createSlice({
  name: 'customers',
  initialState,
  reducers: {
    addCustomer(state, action: PayloadAction<Customer>) {
      state.customers.unshift(action.payload)
    },
    updateCustomer(state, action: PayloadAction<Customer>) {
      const index = state.customers.findIndex((c) => c.id === action.payload.id)
      if (index !== -1) {
        state.customers[index] = action.payload
      }
    },
    deleteCustomer(state, action: PayloadAction<string>) {
      state.customers = state.customers.filter((c) => c.id !== action.payload)
    },
    addVehicle(state, action: PayloadAction<{ customerId: string; vehicle: Vehicle }>) {
      const customer = state.customers.find((c) => c.id === action.payload.customerId)
      if (customer) {
        customer.vehicles.push(action.payload.vehicle)
      }
    },
    updateVehicle(state, action: PayloadAction<{ customerId: string; vehicle: Vehicle }>) {
      const customer = state.customers.find((c) => c.id === action.payload.customerId)
      if (customer) {
        const idx = customer.vehicles.findIndex((v) => v.id === action.payload.vehicle.id)
        if (idx !== -1) customer.vehicles[idx] = action.payload.vehicle
      }
    },
    setSearch(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    setFilter(state, action: PayloadAction<Partial<CustomerFilters>>) {
      state.filters = { ...state.filters, ...action.payload }
    },
    setSelectedCustomer(state, action: PayloadAction<string | null>) {
      state.selectedCustomerId = action.payload
    },
    updateLoyaltyPoints(state, action: PayloadAction<{ customerId: string; points: number }>) {
      const customer = state.customers.find((c) => c.id === action.payload.customerId)
      if (customer) {
        customer.loyaltyPoints += action.payload.points
      }
    },
  },
})

export const {
  addCustomer,
  updateCustomer,
  deleteCustomer,
  addVehicle,
  updateVehicle,
  setSearch,
  setFilter,
  setSelectedCustomer,
  updateLoyaltyPoints,
} = customerSlice.actions

// Selectors
export const selectAllCustomers = (state: RootState) => state.customers.customers
export const selectSearchQuery = (state: RootState) => state.customers.searchQuery
export const selectCustomerFilters = (state: RootState) => state.customers.filters
export const selectSelectedCustomerId = (state: RootState) => state.customers.selectedCustomerId

export const selectCustomerById = (id: string) => (state: RootState) =>
  state.customers.customers.find((c) => c.id === id)

export const selectFilteredCustomers = createSelector(
  [selectAllCustomers, selectSearchQuery, selectCustomerFilters],
  (customers, query, filters) => {
    let result = [...customers]

    if (query) {
      const q = query.toLowerCase()
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          (c.email?.toLowerCase().includes(q) ?? false) ||
          c.vehicles.some((v) => v.licensePlate.toLowerCase().includes(q))
      )
    }

    if (filters.tag !== 'all') {
      result = result.filter((c) => c.tags.includes(filters.tag as never))
    }

    if (filters.sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name))
    } else if (filters.sortBy === 'totalSpent') {
      result.sort((a, b) => b.totalSpent - a.totalSpent)
    } else {
      result.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }

    return result
  }
)

export default customerSlice.reducer
