import { useState } from 'react'
import { UserPlus, CheckCircle2, XCircle, Clock, Phone, Mail, Edit2, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectAllStaff, addStaff, updateStaff, removeStaff, toggleClockIn } from '@/store/slices/staffSlice'
import { showToast } from '@/store/slices/uiSlice'
import { staffSchema, type StaffFormData } from '@/lib/validators'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { StaffStatusBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { RoleGuard } from '@/components/ui/RoleGuard'
import { generateId, formatCurrency } from '@/lib/utils'
import type { StaffMember } from '@/types'

const ROLE_LABELS: Record<string, string> = {
  washer: 'Washer',
  supervisor: 'Supervisor',
  cashier: 'Cashier',
  manager: 'Manager',
}

const ROLE_COLORS: Record<string, string> = {
  manager: 'bg-purple-100 text-purple-700',
  supervisor: 'bg-blue-100 text-blue-700',
  cashier: 'bg-green-100 text-green-700',
  washer: 'bg-slate-100 text-slate-700',
}

function StaffCard({ member, onEdit, onDelete }: { member: StaffMember; onEdit: () => void; onDelete: () => void }) {
  const dispatch = useAppDispatch()
  const todayShift = member.shifts.find((s) => s.date === new Date().toISOString().split('T')[0])

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <Avatar name={member.name} src={member.avatar} size="lg" />
          <div>
            <p className="font-semibold text-slate-900">{member.name}</p>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLORS[member.role]}`}>
              {ROLE_LABELS[member.role]}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <RoleGuard module="staff" action="edit">
            <button onClick={onEdit} className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
              <Edit2 className="h-4 w-4" />
            </button>
          </RoleGuard>
          <RoleGuard module="staff" action="delete">
            <button onClick={onDelete} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
              <Trash2 className="h-4 w-4" />
            </button>
          </RoleGuard>
        </div>
      </div>

      <div className="space-y-2 text-sm mb-4">
        <div className="flex items-center gap-2 text-slate-600">
          <Phone className="h-3.5 w-3.5 text-slate-400" />{member.phone}
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Mail className="h-3.5 w-3.5 text-slate-400" />{member.email}
        </div>
        <div className="flex items-center justify-between">
          <StaffStatusBadge status={member.status} />
          <span className="text-slate-500">{formatCurrency(member.hourlyRate)}/hr</span>
        </div>
      </div>

      {/* Performance metrics */}
      <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900">{member.performanceMetrics.totalWashesThisMonth}</p>
          <p className="text-[11px] text-slate-400">Washes/mo</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900">{member.performanceMetrics.customerRating.toFixed(1)}</p>
          <p className="text-[11px] text-slate-400">Rating</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-bold text-slate-900">{member.performanceMetrics.attendanceRate}%</p>
          <p className="text-[11px] text-slate-400">Attendance</p>
        </div>
      </div>

      {/* Today's shift attendance */}
      {todayShift && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              {todayShift.startTime} – {todayShift.endTime}
            </div>
            <RoleGuard module="staff" action="edit">
              <button
                onClick={() => dispatch(toggleClockIn({ staffId: member.id, shiftId: todayShift.id }))}
                className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                  todayShift.clockedIn
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {todayShift.clockedIn ? (
                  <><CheckCircle2 className="h-3.5 w-3.5" /> Clocked In</>
                ) : (
                  <><XCircle className="h-3.5 w-3.5" /> Not Clocked In</>
                )}
              </button>
            </RoleGuard>
          </div>
        </div>
      )}
    </div>
  )
}

function StaffModal({
  open,
  onClose,
  editMember,
}: {
  open: boolean
  onClose: () => void
  editMember?: StaffMember
}) {
  const dispatch = useAppDispatch()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StaffFormData>({
    resolver: zodResolver(staffSchema),
    defaultValues: editMember
      ? {
          name: editMember.name,
          phone: editMember.phone,
          email: editMember.email,
          role: editMember.role,
          hireDate: editMember.hireDate,
          hourlyRate: editMember.hourlyRate,
        }
      : {},
  })

  const handleClose = () => {
    reset()
    onClose()
  }

  const onSubmit = (data: StaffFormData) => {
    if (editMember) {
      dispatch(updateStaff({ ...editMember, ...data }))
      dispatch(showToast({ variant: 'success', title: 'Staff updated' }))
    } else {
      const member: StaffMember = {
        id: generateId(),
        ...data,
        status: 'active',
        shifts: [],
        performanceMetrics: { avgWashTime: 0, totalWashesThisMonth: 0, customerRating: 5, attendanceRate: 100 },
      }
      dispatch(addStaff(member))
      dispatch(showToast({ variant: 'success', title: 'Staff member added' }))
    }
    handleClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={editMember ? 'Edit Staff Member' : 'Add Staff Member'}
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)}>{editMember ? 'Save Changes' : 'Add Staff'}</Button>
        </>
      }
    >
      <form className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input label="Full Name *" placeholder="Suresh Babu" error={errors.name?.message} {...register('name')} />
          </div>
          <Input label="Phone *" placeholder="9845012345" type="tel" error={errors.phone?.message} {...register('phone')} />
          <Input label="Email *" placeholder="suresh@carwash.com" type="email" error={errors.email?.message} {...register('email')} />
          <Select label="Role *" error={errors.role?.message} {...register('role')}>
            <option value="">Select role</option>
            <option value="washer">Washer</option>
            <option value="supervisor">Supervisor</option>
            <option value="cashier">Cashier</option>
            <option value="manager">Manager</option>
          </Select>
          <Input label="Hire Date *" type="date" error={errors.hireDate?.message} {...register('hireDate')} />
          <div className="col-span-2">
            <Input
              label="Hourly Rate (₹) *"
              type="number"
              placeholder="120"
              error={errors.hourlyRate?.message}
              {...register('hourlyRate', { valueAsNumber: true })}
            />
          </div>
        </div>
      </form>
    </Modal>
  )
}

export function Staff() {
  const dispatch = useAppDispatch()
  const allStaff = useAppSelector(selectAllStaff)
  const [addOpen, setAddOpen] = useState(false)
  const [editMember, setEditMember] = useState<StaffMember | undefined>()
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | undefined>()
  const [filterStatus, setFilterStatus] = useState('all')

  const filtered = filterStatus === 'all' ? allStaff : allStaff.filter((s) => s.status === filterStatus)

  const handleDelete = () => {
    if (deleteTarget) {
      dispatch(removeStaff(deleteTarget.id))
      dispatch(showToast({ variant: 'success', title: 'Staff removed' }))
      setDeleteTarget(undefined)
    }
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-2">
          {['all', 'active', 'on_leave', 'inactive'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterStatus === s
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s === 'all' ? 'All' : s === 'on_leave' ? 'On Leave' : s.charAt(0).toUpperCase() + s.slice(1)}
              <span className="ml-1.5 text-xs opacity-70">
                {s === 'all' ? allStaff.length : allStaff.filter((x) => x.status === s).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <RoleGuard module="staff" action="create">
          <Button icon={<UserPlus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
            Add Staff
          </Button>
        </RoleGuard>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-8 w-8" />}
          title="No staff members"
          description="Add your first team member to get started."
          action={{ label: 'Add Staff', onClick: () => setAddOpen(true) }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((member) => (
            <StaffCard
              key={member.id}
              member={member}
              onEdit={() => setEditMember(member)}
              onDelete={() => setDeleteTarget(member)}
            />
          ))}
        </div>
      )}

      <StaffModal open={addOpen || !!editMember} onClose={() => { setAddOpen(false); setEditMember(undefined) }} editMember={editMember} />

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(undefined)}
        onConfirm={handleDelete}
        title="Remove Staff Member"
        description={`Are you sure you want to remove ${deleteTarget?.name}? This cannot be undone.`}
      />
    </div>
  )
}
