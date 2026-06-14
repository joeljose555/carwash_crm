import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { Role, Permission } from '@/types'
import { DEFAULT_ROLES } from '@/lib/mockData'

interface RoleState {
  roles: Role[]
  selectedRoleId: string | null
  isLoading: boolean
}

const initialState: RoleState = {
  roles: DEFAULT_ROLES,
  selectedRoleId: null,
  isLoading: false,
}

const roleSlice = createSlice({
  name: 'roles',
  initialState,
  reducers: {
    createRole(state, action: PayloadAction<Role>) {
      state.roles.push(action.payload)
    },
    updateRole(state, action: PayloadAction<Role>) {
      const index = state.roles.findIndex((r) => r.id === action.payload.id)
      if (index !== -1) {
        state.roles[index] = action.payload
      }
    },
    deleteRole(state, action: PayloadAction<string>) {
      state.roles = state.roles.filter(
        (r) => r.id !== action.payload && !r.isSystem
      )
    },
    setSelectedRole(state, action: PayloadAction<string | null>) {
      state.selectedRoleId = action.payload
    },
    assignPermissions(
      state,
      action: PayloadAction<{ roleId: string; permissions: Permission[] }>
    ) {
      const role = state.roles.find((r) => r.id === action.payload.roleId)
      if (role && !role.isSystem) {
        role.permissions = action.payload.permissions
      }
    },
  },
})

export const { createRole, updateRole, deleteRole, setSelectedRole, assignPermissions } =
  roleSlice.actions

// Selectors
export const selectAllRoles = (state: RootState) => state.roles.roles
export const selectRoleById = (id: string) => (state: RootState) =>
  state.roles.roles.find((r) => r.id === id)
export const selectSelectedRoleId = (state: RootState) => state.roles.selectedRoleId

export default roleSlice.reducer
