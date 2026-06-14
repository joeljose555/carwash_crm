import { createSlice, type PayloadAction, createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { StaffMember, Shift } from '@/types'
import { MOCK_STAFF } from '@/lib/mockData'

interface StaffState {
  staff: StaffMember[]
  selectedStaffId: string | null
  isLoading: boolean
}

const initialState: StaffState = {
  staff: MOCK_STAFF,
  selectedStaffId: null,
  isLoading: false,
}

const staffSlice = createSlice({
  name: 'staff',
  initialState,
  reducers: {
    addStaff(state, action: PayloadAction<StaffMember>) {
      state.staff.push(action.payload)
    },
    updateStaff(state, action: PayloadAction<StaffMember>) {
      const index = state.staff.findIndex((s) => s.id === action.payload.id)
      if (index !== -1) {
        state.staff[index] = action.payload
      }
    },
    removeStaff(state, action: PayloadAction<string>) {
      state.staff = state.staff.filter((s) => s.id !== action.payload)
    },
    logShift(state, action: PayloadAction<Shift>) {
      const member = state.staff.find((s) => s.id === action.payload.staffId)
      if (member) {
        member.shifts.push(action.payload)
      }
    },
    updateStatus(
      state,
      action: PayloadAction<{ staffId: string; status: StaffMember['status'] }>
    ) {
      const member = state.staff.find((s) => s.id === action.payload.staffId)
      if (member) {
        member.status = action.payload.status
      }
    },
    linkUserAccount(
      state,
      action: PayloadAction<{ staffId: string; userId: string }>
    ) {
      const member = state.staff.find((s) => s.id === action.payload.staffId)
      if (member) {
        member.userId = action.payload.userId
      }
    },
    toggleClockIn(
      state,
      action: PayloadAction<{ staffId: string; shiftId: string }>
    ) {
      const member = state.staff.find((s) => s.id === action.payload.staffId)
      if (member) {
        const shift = member.shifts.find((sh) => sh.id === action.payload.shiftId)
        if (shift) {
          shift.clockedIn = !shift.clockedIn
        }
      }
    },
    setSelectedStaff(state, action: PayloadAction<string | null>) {
      state.selectedStaffId = action.payload
    },
  },
})

export const {
  addStaff,
  updateStaff,
  removeStaff,
  logShift,
  updateStatus,
  linkUserAccount,
  toggleClockIn,
  setSelectedStaff,
} = staffSlice.actions

// Selectors
export const selectAllStaff = (state: RootState) => state.staff.staff
export const selectSelectedStaffId = (state: RootState) => state.staff.selectedStaffId

export const selectStaffById = (id: string) => (state: RootState) =>
  state.staff.staff.find((s) => s.id === id)

export const selectActiveStaff = createSelector([selectAllStaff], (staff) =>
  staff.filter((s) => s.status === 'active')
)

export const selectStaffOnShiftToday = createSelector([selectAllStaff], (staff) => {
  const today = new Date().toISOString().split('T')[0]
  return staff.filter((s) =>
    s.shifts.some((sh) => sh.date === today && sh.clockedIn)
  )
})

export default staffSlice.reducer
