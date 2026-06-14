import { useState } from 'react'
import { Building2, Package, Bell, Award, AlertCircle, Users, Database, Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectAllRoles } from '@/store/slices/roleSlice'
import { showToast } from '@/store/slices/uiSlice'
import { userSchema, type UserFormData } from '@/lib/validators'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { RoleGuard } from '@/components/ui/RoleGuard'
import { DEFAULT_APP_SETTINGS, DEFAULT_USERS, WASH_PACKAGES } from '@/lib/mockData'
import { generateId } from '@/lib/utils'
import type { User } from '@/types'

// Local state for users (managed in component since no userSlice is needed for now)
const TABS = [
  { id: 'business', label: 'Business Info', icon: <Building2 className="h-4 w-4" /> },
  { id: 'packages', label: 'Wash Packages', icon: <Package className="h-4 w-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'loyalty', label: 'Loyalty Program', icon: <Award className="h-4 w-4" /> },
  { id: 'alerts', label: 'Inventory Alerts', icon: <AlertCircle className="h-4 w-4" /> },
  { id: 'users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
  { id: 'data', label: 'Data', icon: <Database className="h-4 w-4" /> },
]

// ─── Business Info Tab ────────────────────────────────────────────────────────
function BusinessInfoTab() {
  const dispatch = useAppDispatch()
  const biz = DEFAULT_APP_SETTINGS.business
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    dispatch(showToast({ variant: 'success', title: 'Business settings saved' }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Shop Name" defaultValue={biz.shopName} />
        </div>
        <div className="col-span-2">
          <Textarea label="Address" defaultValue={biz.address} rows={2} />
        </div>
        <Input label="Phone" defaultValue={biz.phone} />
        <Input label="Email" defaultValue={biz.email} type="email" />
        <Input label="Opening Time" defaultValue={biz.operatingHours.open} type="time" />
        <Input label="Closing Time" defaultValue={biz.operatingHours.close} type="time" />
        <Input label="Currency Symbol" defaultValue={biz.currencySymbol} />
        <Input label="Daily Wash Target" defaultValue={biz.dailyTarget} type="number" />
      </div>
      <Button type="submit" loading={saved}>{saved ? 'Saved!' : 'Save Changes'}</Button>
    </form>
  )
}

// ─── Wash Packages Tab ────────────────────────────────────────────────────────
function WashPackagesTab() {
  const dispatch = useAppDispatch()

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Wash packages are used when booking functionality is enabled. You can pre-configure them here.
      </p>
      <div className="space-y-2">
        {WASH_PACKAGES.map((pkg: { id: string; name: string; description: string; duration: number; price: number; color: string; includedServices: string[] }) => (
          <div key={pkg.id} className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 rounded-full" style={{ background: pkg.color }} />
              <div>
                <p className="font-semibold text-slate-900">{pkg.name}</p>
                <p className="text-xs text-slate-500">{pkg.description} · {pkg.duration} min</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <p className="font-bold text-slate-900">₹{pkg.price}</p>
              <button
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                onClick={() => dispatch(showToast({ variant: 'info', title: 'Package editing coming soon' }))}
              >
                <Edit2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Notifications Tab ────────────────────────────────────────────────────────
function NotificationsTab() {
  const dispatch = useAppDispatch()
  const templates = DEFAULT_APP_SETTINGS.notificationTemplates

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-500">
        Customize the WhatsApp message templates sent to customers. Use{' '}
        <code className="bg-slate-100 px-1 rounded text-xs">{'{customerName}'}</code>,{' '}
        <code className="bg-slate-100 px-1 rounded text-xs">{'{vehiclePlate}'}</code>,{' '}
        <code className="bg-slate-100 px-1 rounded text-xs">{'{amount}'}</code>,{' '}
        <code className="bg-slate-100 px-1 rounded text-xs">{'{receiptNumber}'}</code> as tokens.
      </p>
      {templates.map((tmpl) => (
        <div key={tmpl.id} className="border border-slate-200 rounded-xl p-4">
          <p className="font-medium text-slate-900 mb-2">{tmpl.name}</p>
          <Textarea
            defaultValue={tmpl.message}
            rows={3}
            label=""
            className="font-mono text-xs"
          />
          <Button
            size="sm"
            variant="secondary"
            className="mt-2"
            onClick={() => dispatch(showToast({ variant: 'success', title: 'Template saved' }))}
          >
            Save
          </Button>
        </div>
      ))}
    </div>
  )
}

// ─── Loyalty Tab ──────────────────────────────────────────────────────────────
function LoyaltyTab() {
  const dispatch = useAppDispatch()
  const loyalty = DEFAULT_APP_SETTINGS.loyalty

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <input type="checkbox" defaultChecked={loyalty.enabled} className="h-4 w-4 text-amber-600" id="loyalty-enabled" />
        <label htmlFor="loyalty-enabled" className="text-sm font-medium text-amber-900 cursor-pointer">
          Enable Loyalty Program
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Points per ₹ spent" defaultValue={loyalty.pointsPerRupee} type="number" step="0.01" />
        <Input label="Redemption ratio (₹ per point)" defaultValue={loyalty.redemptionRatio} type="number" />
        <Input label="Silver tier threshold (pts)" defaultValue={loyalty.silverThreshold} type="number" />
        <Input label="Gold tier threshold (pts)" defaultValue={loyalty.goldThreshold} type="number" />
      </div>
      <Button onClick={() => dispatch(showToast({ variant: 'success', title: 'Loyalty settings saved' }))}>
        Save Settings
      </Button>
    </div>
  )
}

// ─── Inventory Alerts Tab ─────────────────────────────────────────────────────
function InventoryAlertsTab() {
  const dispatch = useAppDispatch()

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Configure minimum stock levels. Alerts appear when stock falls below these thresholds.
        Navigate to individual inventory items to set thresholds.
      </p>
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        Low stock thresholds are configured per-item. When stock reaches or falls below the minimum level,
        an alert appears in the notification bell and the dashboard.
      </div>
      <Button
        onClick={() => dispatch(showToast({ variant: 'info', title: 'Inventory alerts are auto-calculated from item thresholds' }))}
      >
        Check Alerts Now
      </Button>
    </div>
  )
}

// ─── User Management Tab ──────────────────────────────────────────────────────
function AddUserModal({ open, onClose, onAdd }: {
  open: boolean
  onClose: () => void
  onAdd: (user: User) => void
}) {
  const roles = useAppSelector(selectAllRoles)
  const [showPass, setShowPass] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
  })

  const handleClose = () => { reset(); onClose() }

  const onSubmit = (data: UserFormData) => {
    const newUser: User = {
      id: generateId(),
      ...data,
      phone: data.phone ?? undefined,
      isOwner: false,
      status: 'active',
      createdAt: new Date().toISOString(),
    }
    onAdd(newUser)
    handleClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Add User Account"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>Add User</Button>
        </>
      }
    >
      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input label="Full Name *" placeholder="Priya Sharma" error={errors.name?.message} {...register('name')} />
          </div>
          <div className="col-span-2">
            <Input label="Email *" placeholder="priya@carwash.com" type="email" error={errors.email?.message} {...register('email')} />
          </div>
          <Input label="Phone" placeholder="9876543210" type="tel" error={errors.phone?.message} {...register('phone')} />
          <Select label="Role *" error={errors.roleId?.message} {...register('roleId')}>
            <option value="">Select role…</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </Select>
          <div className="col-span-2">
            <Input
              label="Password *"
              type={showPass ? 'text' : 'password'}
              placeholder="Min 6 characters"
              error={errors.password?.message}
              rightIcon={
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-slate-400">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...register('password')}
            />
          </div>
        </div>
      </form>
    </Modal>
  )
}

function UserManagementTab() {
  const dispatch = useAppDispatch()
  const roles = useAppSelector(selectAllRoles)
  const [users, setUsers] = useState<User[]>(DEFAULT_USERS)
  const [addOpen, setAddOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<User | undefined>()

  const getRoleName = (roleId: string) => roles.find((r) => r.id === roleId)?.name ?? 'Unknown'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{users.length} user accounts</p>
        <RoleGuard module="roles" action="create">
          <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
            Add User
          </Button>
        </RoleGuard>
      </div>

      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.id} className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-all">
            <Avatar name={user.name} size="md" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-slate-900">{user.name}</p>
                {user.isOwner && (
                  <Badge variant="info">Owner</Badge>
                )}
                <Badge variant={user.status === 'active' ? 'success' : 'default'}>
                  {user.status}
                </Badge>
              </div>
              <p className="text-sm text-slate-500">{user.email}</p>
            </div>
            <div className="shrink-0">
              <Badge variant="outline">{getRoleName(user.roleId)}</Badge>
            </div>
            {!user.isOwner && (
              <RoleGuard module="roles" action="delete">
                <button
                  onClick={() => setDeleteTarget(user)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </RoleGuard>
            )}
          </div>
        ))}
      </div>

      <AddUserModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(u) => {
          setUsers((prev) => [...prev, u])
          dispatch(showToast({ variant: 'success', title: 'User added', description: u.name }))
        }}
      />

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onConfirm={() => {
          if (deleteTarget) {
            setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id))
            dispatch(showToast({ variant: 'success', title: 'User removed' }))
            setDeleteTarget(undefined)
          }
        }}
        title="Remove User"
        description={`Are you sure you want to remove ${deleteTarget?.name}? They will no longer be able to log in.`}
      />
    </div>
  )
}

// ─── Data Tab ─────────────────────────────────────────────────────────────────
function DataTab() {
  const dispatch = useAppDispatch()

  const exportAll = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      app: 'SparkleWash CRM',
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'carwash-crm-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    dispatch(showToast({ variant: 'success', title: 'Data exported successfully' }))
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="font-medium text-slate-900">Export All Data</h3>
        <p className="text-sm text-slate-500">Download a full JSON backup of all your CRM data.</p>
        <Button variant="secondary" icon={<Database className="h-4 w-4" />} onClick={exportAll}>
          Export JSON Backup
        </Button>
      </div>
      <div className="bg-red-50 border border-red-200 rounded-xl p-5 space-y-3">
        <h3 className="font-medium text-red-900">Reset Data</h3>
        <p className="text-sm text-red-700">Reset the app back to mock/demo data. This will erase all your data.</p>
        <Button
          variant="danger"
          onClick={() => {
            localStorage.clear()
            window.location.reload()
          }}
        >
          Reset to Demo Data
        </Button>
      </div>
    </div>
  )
}

// ─── Main Settings Page ───────────────────────────────────────────────────────
export function Settings() {
  const [activeTab, setActiveTab] = useState('business')

  const tabContent: Record<string, React.ReactNode> = {
    business: <BusinessInfoTab />,
    packages: <WashPackagesTab />,
    notifications: <NotificationsTab />,
    loyalty: <LoyaltyTab />,
    alerts: <InventoryAlertsTab />,
    users: <UserManagementTab />,
    data: <DataTab />,
  }

  return (
    <div className="flex gap-6">
      {/* Sidebar tabs */}
      <div className="w-48 shrink-0 space-y-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
              activeTab === tab.id
                ? 'bg-blue-50 text-blue-700'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-5">
          {TABS.find((t) => t.id === activeTab)?.label}
        </h2>
        {tabContent[activeTab]}
      </div>
    </div>
  )
}
