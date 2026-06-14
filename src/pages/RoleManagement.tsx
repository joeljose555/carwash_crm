import { useState } from 'react'
import { Shield, Plus, Edit2, Trash2, Lock, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectAllRoles, createRole, updateRole, deleteRole } from '@/store/slices/roleSlice'
import { showToast } from '@/store/slices/uiSlice'
import { roleSchema, type RoleFormData } from '@/lib/validators'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { RoleTypeBadge } from '@/components/ui/Badge'
import { PermissionMatrix } from '@/components/ui/PermissionMatrix'
import { EmptyState } from '@/components/ui/EmptyState'
import { generateId } from '@/lib/utils'
import { DEFAULT_MANAGER_PERMISSIONS, DEFAULT_SUPERVISOR_PERMISSIONS, DEFAULT_STAFF_PERMISSIONS } from '@/lib/constants'
import type { Role, Permission, BaseRoleType } from '@/types'

function RoleCard({ role, onEdit, onDelete }: { role: Role; onEdit: () => void; onDelete: () => void }) {
  const moduleCount = role.permissions.length

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
            {role.isSystem ? (
              <Lock className="h-5 w-5 text-blue-600" />
            ) : (
              <Shield className="h-5 w-5 text-blue-600" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold text-slate-900">{role.name}</p>
              {role.isSystem && (
                <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium">
                  System
                </span>
              )}
            </div>
            <RoleTypeBadge type={role.baseType} />
          </div>
        </div>
        {!role.isSystem && (
          <div className="flex items-center gap-1">
            <button
              onClick={onEdit}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {role.description && (
        <p className="text-sm text-slate-500 mb-3">{role.description}</p>
      )}

      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <Shield className="h-3.5 w-3.5" />{moduleCount} modules
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {role.permissions.reduce((sum, p) => sum + p.actions.length, 0)} permissions
        </span>
      </div>

      {/* Permission preview */}
      <div className="mt-3 flex flex-wrap gap-1">
        {role.permissions.slice(0, 4).map((p) => (
          <span key={p.module} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">
            {p.module}
          </span>
        ))}
        {role.permissions.length > 4 && (
          <span className="text-xs text-blue-500 px-2 py-0.5">+{role.permissions.length - 4} more</span>
        )}
      </div>
    </div>
  )
}

function RoleModal({ open, onClose, editRole }: { open: boolean; onClose: () => void; editRole?: Role }) {
  const dispatch = useAppDispatch()
  const [permissions, setPermissions] = useState<Permission[]>(
    editRole?.permissions ?? DEFAULT_STAFF_PERMISSIONS
  )

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: editRole
      ? { name: editRole.name, baseType: editRole.baseType, description: editRole.description }
      : { baseType: 'staff' },
  })

  const baseType = watch('baseType')

  // Auto-apply defaults when base type changes
  const applyDefaults = (type: BaseRoleType) => {
    const defaults = {
      manager: DEFAULT_MANAGER_PERMISSIONS,
      supervisor: DEFAULT_SUPERVISOR_PERMISSIONS,
      staff: DEFAULT_STAFF_PERMISSIONS,
    }
    setPermissions(defaults[type])
  }

  const handleClose = () => {
    reset()
    setPermissions(DEFAULT_STAFF_PERMISSIONS)
    onClose()
  }

  const onSubmit = (data: RoleFormData) => {
    if (editRole) {
      dispatch(updateRole({ ...editRole, ...data, permissions }))
      dispatch(showToast({ variant: 'success', title: 'Role updated' }))
    } else {
      const newRole: Role = {
        id: generateId(),
        ...data,
        permissions,
        isSystem: false,
        createdAt: new Date().toISOString(),
        createdBy: 'current-user',
      }
      dispatch(createRole(newRole))
      dispatch(showToast({ variant: 'success', title: 'Role created', description: `"${data.name}" has been created.` }))
    }
    handleClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={editRole ? `Edit Role: ${editRole.name}` : 'Create New Role'}
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>{editRole ? 'Save Changes' : 'Create Role'}</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Role Name *"
            placeholder="e.g. Senior Cashier"
            error={errors.name?.message}
            {...register('name')}
          />
          <Select
            label="Base Type *"
            error={errors.baseType?.message}
            {...register('baseType', {
              onChange: (e) => {
                setValue('baseType', e.target.value as BaseRoleType)
                applyDefaults(e.target.value as BaseRoleType)
              },
            })}
          >
            <option value="manager">Manager</option>
            <option value="supervisor">Supervisor</option>
            <option value="staff">Staff</option>
          </Select>
        </div>

        <Textarea
          label="Description"
          placeholder="Describe what this role can do…"
          rows={2}
          {...register('description')}
        />

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-700">Permissions</p>
            <button
              type="button"
              onClick={() => applyDefaults(baseType as BaseRoleType)}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              Reset to {baseType} defaults
            </button>
          </div>
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
            <PermissionMatrix permissions={permissions} onChange={setPermissions} />
          </div>
        </div>
      </div>
    </Modal>
  )
}

export function RoleManagement() {
  const dispatch = useAppDispatch()
  const roles = useAppSelector(selectAllRoles)
  const [modalOpen, setModalOpen] = useState(false)
  const [editRole, setEditRole] = useState<Role | undefined>()
  const [deleteTarget, setDeleteTarget] = useState<Role | undefined>()

  const handleDelete = () => {
    if (deleteTarget) {
      dispatch(deleteRole(deleteTarget.id))
      dispatch(showToast({ variant: 'success', title: 'Role deleted' }))
      setDeleteTarget(undefined)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {roles.length} role{roles.length !== 1 ? 's' : ''} configured
          </p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
          Create Role
        </Button>
      </div>

      {/* Roles grid */}
      {roles.length === 0 ? (
        <EmptyState
          icon={<Shield className="h-8 w-8" />}
          title="No roles defined"
          description="Create roles to control what each user can access."
          action={{ label: 'Create Role', onClick: () => setModalOpen(true) }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              onEdit={() => setEditRole(role)}
              onDelete={() => setDeleteTarget(role)}
            />
          ))}
        </div>
      )}

      {/* Info note */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <p className="font-medium mb-1 flex items-center gap-2">
          <Lock className="h-4 w-4" /> About Role-Based Access Control
        </p>
        <p className="text-blue-600">
          Roles define what each user can see and do in the system. The Owner role has unrestricted access
          and cannot be modified. Custom roles can be tailored with granular permissions per module.
          Assign roles to users in the <strong>Settings → User Management</strong> tab.
        </p>
      </div>

      <RoleModal
        open={modalOpen || !!editRole}
        onClose={() => { setModalOpen(false); setEditRole(undefined) }}
        editRole={editRole}
      />

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onConfirm={handleDelete}
        title="Delete Role"
        description={`Are you sure you want to delete the "${deleteTarget?.name}" role? Users with this role will lose their permissions.`}
      />
    </div>
  )
}
