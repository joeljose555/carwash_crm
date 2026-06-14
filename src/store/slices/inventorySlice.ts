import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { InventoryItem } from '@/types'
import { MOCK_INVENTORY } from '@/lib/mockData'

interface InventoryState {
  items: InventoryItem[]
  isLoading: boolean
}

const initialState: InventoryState = {
  items: MOCK_INVENTORY,
  isLoading: false,
}

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    addItem(state, action: PayloadAction<InventoryItem>) {
      state.items.push(action.payload)
    },
    updateItem(state, action: PayloadAction<InventoryItem>) {
      const index = state.items.findIndex((i) => i.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    },
    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.id !== action.payload)
    },
    updateStock(
      state,
      action: PayloadAction<{ itemId: string; quantity: number }>
    ) {
      const item = state.items.find((i) => i.id === action.payload.itemId)
      if (item) {
        item.currentStock = Math.max(0, item.currentStock + action.payload.quantity)
      }
    },
    restock(
      state,
      action: PayloadAction<{ itemId: string; quantity: number }>
    ) {
      const item = state.items.find((i) => i.id === action.payload.itemId)
      if (item) {
        item.currentStock = Math.min(
          item.maxStockLevel,
          item.currentStock + action.payload.quantity
        )
        item.lastRestockedAt = new Date().toISOString()
      }
    },
  },
})

export const { addItem, updateItem, removeItem, updateStock, restock } = inventorySlice.actions

// Selectors
export const selectAllItems = (state: RootState) => state.inventory.items

export const selectLowStockAlerts = createSelector([selectAllItems], (items) =>
  items.filter((i) => i.currentStock <= i.minStockLevel)
)

export const selectCriticalItems = createSelector([selectAllItems], (items) =>
  items.filter((i) => i.currentStock === 0)
)

export const selectStockValue = createSelector([selectAllItems], (items) =>
  items.reduce((sum, i) => sum + i.currentStock * i.costPerUnit, 0)
)

export default inventorySlice.reducer
