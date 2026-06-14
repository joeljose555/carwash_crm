import { useState, useEffect } from 'react'
import { Car, Clock, CheckCircle2, XCircle, PlayCircle, UserPlus, Wrench } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  selectActiveWashJobs,
  selectTodayCompletedJobs,
  updateWashJobStatus,
  deleteWashJob,
} from '@/store/slices/washJobSlice'
import { AddCustomerModal } from '@/components/customers/AddCustomerModal'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency } from '@/lib/utils'
import type { WashJob, WashJobStatus } from '@/types'

// ─── Timer hook ───────────────────────────────────────────────────────────────

function useElapsedSeconds(startedAt: string | undefined, active: boolean): number {
  const [elapsed, setElapsed] = useState(() =>
    startedAt ? Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000) : 0
  )

  useEffect(() => {
    if (!active || !startedAt) return
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [active, startedAt])

  return elapsed
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// ─── Wash Job Card ────────────────────────────────────────────────────────────

function WashJobCard({ job }: { job: WashJob }) {
  const dispatch = useAppDispatch()
  const isInProgress = job.status === 'in-progress'
  const elapsed = useElapsedSeconds(job.startedAt, isInProgress)
  const totalSeconds = job.packageDurationMinutes * 60
  const progressPct = isInProgress
    ? Math.min(100, Math.round((elapsed / totalSeconds) * 100))
    : 0
  const isOverdue = isInProgress && elapsed > totalSeconds

  const statusAction = (status: WashJobStatus) => {
    dispatch(updateWashJobStatus({ id: job.id, status }))
  }

  return (
    <div
      className={[
        'relative bg-white rounded-xl border-2 overflow-hidden transition-all',
        isInProgress ? 'border-blue-400 shadow-md' : 'border-slate-200',
      ].join(' ')}
    >
      {/* Color accent top bar */}
      <div className="h-1" style={{ background: job.packageColor }} />

      <div className="p-4 space-y-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-slate-900">{job.customerName}</p>
              <StatusBadge status={job.status} />
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <Car className="h-3.5 w-3.5" />
              {job.vehicleMakeModel} · {job.vehiclePlate} · {job.vehicleColor}
            </p>
          </div>

          {/* Timer (in-progress only) */}
          {isInProgress && (
            <div className={[
              'shrink-0 text-right',
              isOverdue ? 'text-red-600' : 'text-blue-600',
            ].join(' ')}>
              <p className="font-mono font-bold text-lg leading-none">{formatDuration(elapsed)}</p>
              <p className="text-xs mt-0.5 opacity-70">/ {job.packageDurationMinutes}m</p>
            </div>
          )}
        </div>

        {/* Package + addons */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full text-white"
            style={{ background: job.packageColor }}
          >
            <Wrench className="h-3 w-3" />
            {job.packageName}
          </span>
          {job.addonNames.map((a) => (
            <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{a}</span>
          ))}
          <span className="ml-auto text-sm font-semibold text-slate-800">
            {formatCurrency(job.packagePrice)}
          </span>
        </div>

        {/* Progress bar (in-progress only) */}
        {isInProgress && (
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>{progressPct}% complete</span>
              {isOverdue && <span className="text-red-500 font-medium">Overdue</span>}
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={[
                  'h-full rounded-full transition-all duration-1000',
                  isOverdue ? 'bg-red-500' : 'bg-blue-500',
                ].join(' ')}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Queued: show wait time */}
        {job.status === 'queued' && (
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Queued {formatQueuedTime(job.queuedAt)}
          </p>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-2 pt-1">
          {job.status === 'queued' && (
            <>
              <Button
                size="sm"
                onClick={() => statusAction('in-progress')}
                icon={<PlayCircle className="h-3.5 w-3.5" />}
                className="flex-1"
              >
                Start Wash
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => dispatch(deleteWashJob(job.id))}
                className="text-red-500 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          )}
          {job.status === 'in-progress' && (
            <>
              <Button
                size="sm"
                onClick={() => statusAction('completed')}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                className="flex-1 bg-green-600 hover:bg-green-700 focus:ring-green-500"
              >
                Mark Complete
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => statusAction('cancelled')}
                className="text-red-500 hover:bg-red-50"
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: WashJobStatus }) {
  const map: Record<WashJobStatus, { label: string; variant: 'info' | 'success' | 'danger' | 'default' | 'warning' }> = {
    queued:        { label: 'Queued',      variant: 'default' },
    'in-progress': { label: 'In Progress', variant: 'info' },
    completed:     { label: 'Done',        variant: 'success' },
    cancelled:     { label: 'Cancelled',   variant: 'danger' },
  }
  const { label, variant } = map[status]
  return <Badge variant={variant} size="sm">{label}</Badge>
}

function formatQueuedTime(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins === 1) return '1 min ago'
  return `${mins} mins ago`
}

// ─── Completed Row (compact) ──────────────────────────────────────────────────

function CompletedRow({ job }: { job: WashJob }) {
  const completedAt = job.completedAt ? new Date(job.completedAt) : null
  const timeStr = completedAt
    ? completedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '—'

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 last:border-0">
      <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{job.customerName}</p>
        <p className="text-xs text-slate-400 truncate">{job.vehiclePlate} · {job.packageName}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-slate-900">{formatCurrency(job.packagePrice)}</p>
        <p className="text-xs text-slate-400">{timeStr}</p>
      </div>
    </div>
  )
}

// ─── WashBoard ────────────────────────────────────────────────────────────────

export function WashBoard() {
  const [addOpen, setAddOpen] = useState(false)
  const activeJobs = useAppSelector(selectActiveWashJobs)
  const completedJobs = useAppSelector(selectTodayCompletedJobs)

  const inProgressJobs = activeJobs.filter((j) => j.status === 'in-progress')
  const queuedJobs = activeJobs.filter((j) => j.status === 'queued')

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Wash Board</h1>
          <p className="text-sm text-slate-500">{today}</p>
        </div>
        <Button
          onClick={() => setAddOpen(true)}
          icon={<UserPlus className="h-4 w-4" />}
        >
          New Customer
        </Button>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-700">{inProgressJobs.length}</p>
          <p className="text-xs text-blue-600 mt-0.5">In Progress</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-amber-700">{queuedJobs.length}</p>
          <p className="text-xs text-amber-600 mt-0.5">Queued</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{completedJobs.length}</p>
          <p className="text-xs text-green-600 mt-0.5">Done Today</p>
        </div>
      </div>

      {/* In Progress */}
      {inProgressJobs.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            In Progress ({inProgressJobs.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {inProgressJobs.map((job) => (
              <WashJobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Queued */}
      {queuedJobs.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            Waiting Queue ({queuedJobs.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {queuedJobs.map((job) => (
              <WashJobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {activeJobs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <Car className="h-8 w-8 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700 text-lg">No active washes</p>
          <p className="text-slate-400 text-sm mt-1 mb-5">Queue a new wash to get started</p>
          <Button onClick={() => setAddOpen(true)} icon={<UserPlus className="h-4 w-4" />}>
            New Customer
          </Button>
        </div>
      )}

      {/* Completed today */}
      {completedJobs.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
            Completed Today ({completedJobs.length})
          </h2>
          <div className="bg-white rounded-xl border border-slate-200 px-4 py-1 divide-y divide-slate-100">
            {completedJobs.map((job) => (
              <CompletedRow key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      <AddCustomerModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
