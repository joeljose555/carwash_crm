import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { Toast } from '@/types'

interface UIState {
  sidebarOpen: boolean
  activeModal: string | null
  modalData: unknown
  toastQueue: Toast[]
  theme: 'light' | 'dark'
}

const initialState: UIState = {
  sidebarOpen: true,
  activeModal: null,
  modalData: null,
  toastQueue: [],
  theme: 'light',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openModal(state, action: PayloadAction<{ id: string; data?: unknown }>) {
      state.activeModal = action.payload.id
      state.modalData = action.payload.data ?? null
    },
    closeModal(state) {
      state.activeModal = null
      state.modalData = null
    },
    showToast(state, action: PayloadAction<Omit<Toast, 'id'>>) {
      state.toastQueue.push({
        ...action.payload,
        id: `toast-${Date.now()}`,
      })
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toastQueue = state.toastQueue.filter((t) => t.id !== action.payload)
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload
    },
    setTheme(state, action: PayloadAction<'light' | 'dark'>) {
      state.theme = action.payload
    },
  },
})

export const {
  openModal,
  closeModal,
  showToast,
  dismissToast,
  toggleSidebar,
  setSidebarOpen,
  setTheme,
} = uiSlice.actions

// Selectors
export const selectSidebarOpen = (state: RootState) => state.ui.sidebarOpen
export const selectActiveModal = (state: RootState) => state.ui.activeModal
export const selectModalData = (state: RootState) => state.ui.modalData
export const selectToasts = (state: RootState) => state.ui.toastQueue

export default uiSlice.reducer
