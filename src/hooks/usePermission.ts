import { useAppSelector } from '@/store/hooks'
import { selectCurrentUser } from '@/store/slices/authSlice'
import { selectAllRoles } from '@/store/slices/roleSlice'
import type { PermissionModule, PermissionAction } from '@/types'

export function usePermission() {
  const user = useAppSelector(selectCurrentUser)
  const roles = useAppSelector(selectAllRoles)

  const hasPermission = (module: PermissionModule, action: PermissionAction): boolean => {
    if (!user) return false
    if (user.isOwner) return true
    const role = roles.find((r) => r.id === user.roleId)
    if (!role) return false
    return role.permissions.some(
      (p) => p.module === module && p.actions.includes(action)
    )
  }

  const canAccess = (module: PermissionModule): boolean => hasPermission(module, 'view')

  const canCreate = (module: PermissionModule): boolean => hasPermission(module, 'create')

  const canEdit = (module: PermissionModule): boolean => hasPermission(module, 'edit')

  const canDelete = (module: PermissionModule): boolean => hasPermission(module, 'delete')

  const canExport = (module: PermissionModule): boolean => hasPermission(module, 'export')

  return { hasPermission, canAccess, canCreate, canEdit, canDelete, canExport }
}
