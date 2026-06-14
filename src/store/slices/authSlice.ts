import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { User, AuthState } from '@/types'
import { DEFAULT_USERS } from '@/lib/mockData'

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  sessionExpiry: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart(state) {
      state.isLoading = true
      state.error = null
    },
    loginSuccess(state, action: PayloadAction<User>) {
      state.user = action.payload
      state.isAuthenticated = true
      state.isLoading = false
      state.error = null
      state.sessionExpiry = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()
    },
    loginFailure(state, action: PayloadAction<string>) {
      state.isLoading = false
      state.error = action.payload
      state.isAuthenticated = false
    },
    logout(state) {
      state.user = null
      state.isAuthenticated = false
      state.error = null
      state.sessionExpiry = null
    },
    updateProfile(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload
    },
    clearError(state) {
      state.error = null
    },
  },
})

export const { loginStart, loginSuccess, loginFailure, logout, updateProfile, setError, clearError } =
  authSlice.actions

// Thunk-style action for login
export function login(email: string, password: string) {
  return (dispatch: (action: ReturnType<typeof loginStart | typeof loginSuccess | typeof loginFailure>) => void) => {
    dispatch(loginStart())
    const user = DEFAULT_USERS.find(
      (u) => u.email === email && u.password === password
    )
    if (user) {
      const userWithTimestamp = { ...user, lastLoginAt: new Date().toISOString() }
      dispatch(loginSuccess(userWithTimestamp))
    } else {
      dispatch(loginFailure('Invalid email or password'))
    }
  }
}

// Selectors
export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated
export const selectAuthLoading = (state: RootState) => state.auth.isLoading
export const selectAuthError = (state: RootState) => state.auth.error

export default authSlice.reducer
