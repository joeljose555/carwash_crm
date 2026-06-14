import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import * as Dialog from '@radix-ui/react-dialog'

interface Step {
  title: string
  description?: string
}

interface StepModalProps {
  open: boolean
  onClose: () => void
  title: string
  steps: Step[]
  currentStep: number
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
}

export function StepModal({
  open,
  onClose,
  title,
  steps,
  currentStep,
  children,
  footer,
  size = 'lg',
}: StepModalProps) {
  const sizeClass = { md: 'sm:max-w-md', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl' }[size]

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" />
        <Dialog.Content
          className={cn(
            'fixed z-50 bg-white w-full flex flex-col',
            // Mobile: full screen
            'inset-0',
            // Desktop: centered modal
            'sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2',
            'sm:rounded-xl sm:shadow-2xl sm:mx-4',
            sizeClass
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-100 shrink-0">
            <Dialog.Title className="text-base sm:text-lg font-semibold text-slate-900">{title}</Dialog.Title>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Step indicator */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2">
              {steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        'h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors shrink-0',
                        i < currentStep
                          ? 'bg-blue-600 text-white'
                          : i === currentStep
                          ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                          : 'bg-slate-200 text-slate-500'
                      )}
                    >
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <div className="hidden sm:block">
                      <p className={cn(
                        'text-xs font-medium',
                        i === currentStep ? 'text-blue-600' : 'text-slate-500'
                      )}>
                        {step.title}
                      </p>
                    </div>
                    {/* Mobile: show title only for current step */}
                    <div className="sm:hidden">
                      {i === currentStep && (
                        <p className="text-xs font-medium text-blue-600">{step.title}</p>
                      )}
                    </div>
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className={cn(
                        'h-0.5 rounded flex-1 min-w-[1.5rem] max-w-[2rem]',
                        i < currentStep ? 'bg-blue-600' : 'bg-slate-200'
                      )}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Body — scrollable, fills available height on mobile */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 sm:max-h-[60vh]">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0 bg-white">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
