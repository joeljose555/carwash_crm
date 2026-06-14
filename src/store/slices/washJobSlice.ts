import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { WashJob, WashJobStatus } from '@/types'

interface WashJobState {
  jobs: WashJob[]
}

const initialState: WashJobState = {
  jobs: [],
}

const washJobSlice = createSlice({
  name: 'washJobs',
  initialState,
  reducers: {
    addWashJob(state, action: PayloadAction<WashJob>) {
      state.jobs.unshift(action.payload)
    },
    updateWashJobStatus(
      state,
      action: PayloadAction<{ id: string; status: WashJobStatus }>
    ) {
      const job = state.jobs.find((j) => j.id === action.payload.id)
      if (!job) return
      job.status = action.payload.status
      if (action.payload.status === 'in-progress' && !job.startedAt) {
        job.startedAt = new Date().toISOString()
      }
      if (action.payload.status === 'completed' || action.payload.status === 'cancelled') {
        job.completedAt = new Date().toISOString()
      }
    },
    deleteWashJob(state, action: PayloadAction<string>) {
      state.jobs = state.jobs.filter((j) => j.id !== action.payload)
    },
  },
})

export const { addWashJob, updateWashJobStatus, deleteWashJob } = washJobSlice.actions

// ─── Selectors ────────────────────────────────────────────────────────────────

const selectJobs = (state: RootState) => state.washJobs.jobs

export const selectAllWashJobs = createSelector(selectJobs, (jobs) =>
  [...jobs].sort((a, b) => new Date(b.queuedAt).getTime() - new Date(a.queuedAt).getTime())
)

export const selectActiveWashJobs = createSelector(selectJobs, (jobs) =>
  jobs
    .filter((j) => j.status === 'queued' || j.status === 'in-progress')
    .sort((a, b) => {
      // in-progress first, then queued; within each group, older first
      if (a.status === b.status) return new Date(a.queuedAt).getTime() - new Date(b.queuedAt).getTime()
      return a.status === 'in-progress' ? -1 : 1
    })
)

export const selectTodayCompletedJobs = createSelector(selectJobs, (jobs) => {
  const today = new Date().toDateString()
  return jobs
    .filter((j) => j.status === 'completed' && new Date(j.completedAt!).toDateString() === today)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
})

export const selectTodayJobCount = createSelector(selectJobs, (jobs) => {
  const today = new Date().toDateString()
  return jobs.filter((j) => new Date(j.queuedAt).toDateString() === today).length
})

export default washJobSlice.reducer
