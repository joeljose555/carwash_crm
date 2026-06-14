import { PERMISSION_MODULES, PERMISSION_ACTIONS } from '@/lib/constants'
import type { Permission, PermissionModule, PermissionAction } from '@/types'
import { cn } from '@/lib/utils'

interface PermissionMatrixProps {
  permissions: Permission[]
  onChange: (permissions: Permission[]) => void
  disabled?: boolean
}

const MODULE_LABELS: Record<PermissionModule, string> = {
  dashboard: 'Dashboard',
  customers: 'Customers',
  staff: 'Staff',
  payments: 'Payments',
  inventory: 'Inventory',
  reports: 'Reports',
  settings: 'Settings',
  roles: 'Role Management',
}

const ACTION_LABELS: Record<PermissionAction, string> = {
  view: 'View',
  create: 'Create',
  edit: 'Edit',
  delete: 'Delete',
  export: 'Export',
}

export function PermissionMatrix({ permissions, onChange, disabled }: PermissionMatrixProps) {
  const hasPermission = (module: PermissionModule, action: PermissionAction) => {
    return permissions.some((p) => p.module === module && p.actions.includes(action))
  }

  const toggle = (module: PermissionModule, action: PermissionAction) => {
    if (disabled) return

    const existing = permissions.find((p) => p.module === module)
    if (existing) {
      if (existing.actions.includes(action)) {
        const newActions = existing.actions.filter((a) => a !== action)
        if (newActions.length === 0) {
          onChange(permissions.filter((p) => p.module !== module))
        } else {
          onChange(
            permissions.map((p) =>
              p.module === module ? { ...p, actions: newActions } : p
            )
          )
        }
      } else {
        onChange(
          permissions.map((p) =>
            p.module === module ? { ...p, actions: [...p.actions, action] } : p
          )
        )
      }
    } else {
      onChange([...permissions, { module, actions: [action] }])
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-2 pr-4 font-semibold text-slate-700 w-36">Module</th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action} className="text-center py-2 px-3 font-medium text-slate-600 w-16">
                {ACTION_LABELS[action]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISSION_MODULES.map((module) => (
            <tr key={module} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
              <td className="py-2.5 pr-4 font-medium text-slate-700">{MODULE_LABELS[module]}</td>
              {PERMISSION_ACTIONS.map((action) => {
                const checked = hasPermission(module, action)
                return (
                  <td key={action} className="text-center py-2.5 px-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(module, action)}
                      disabled={disabled}
                      className={cn(
                        'h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500',
                        disabled && 'cursor-not-allowed opacity-60'
                      )}
                    />
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
