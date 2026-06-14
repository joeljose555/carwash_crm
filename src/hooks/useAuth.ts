import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  selectCurrentUser,
  selectIsAuthenticated,
  selectAuthLoading,
  selectAuthError,
  login as loginAction,
  logout as logoutAction,
  clearError,
  updateProfile,
} from '@/store/slices/authSlice'
import type { User } from '@/types'

export function useAuth() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectCurrentUser)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const isLoading = useAppSelector(selectAuthLoading)
  const error = useAppSelector(selectAuthError)

  const login = (email: string, password: string) => {
    dispatch(loginAction(email, password) as never)
  }

  const logout = () => {
    dispatch(logoutAction())
  }

  const clearAuthError = () => {
    dispatch(clearError())
  }

  const updateUserProfile = (data: Partial<User>) => {
    dispatch(updateProfile(data))
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    clearAuthError,
    updateUserProfile,
  }
}
