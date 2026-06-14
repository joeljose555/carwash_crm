import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { addCustomer } from '@/store/slices/customerSlice'
import { addWashJob } from '@/store/slices/washJobSlice'
import { showToast } from '@/store/slices/uiSlice'
import { customerSchema, vehicleSchema, type CustomerFormData, type VehicleFormData } from '@/lib/validators'
import { WASH_PACKAGES, ADDONS, VEHICLE_TYPES } from '@/lib/constants'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { StepModal } from '@/components/ui/StepModal'
import { generateId, formatCurrency } from '@/lib/utils'
import type { Customer, Vehicle, WashJob } from '@/types'

const STEPS = [
  { title: 'Customer Info', description: 'Basic details' },
  { title: 'Vehicle', description: 'Car details' },
  { title: 'Wash Package', description: 'Select service' },
]

interface AddCustomerModalProps {
  open: boolean
  onClose: () => void
}

export function AddCustomerModal({ open, onClose }: AddCustomerModalProps) {
  const dispatch = useAppDispatch()
  const [step, setStep] = useState(0)
  const [selectedPackageId, setSelectedPackageId] = useState<string>('')
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([])
  const [packageError, setPackageError] = useState(false)

  const customerForm = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: { whatsappEnabled: true },
  })

  const vehicleForm = useForm<VehicleFormData>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: { year: new Date().getFullYear(), vehicleType: 'sedan' },
  })

  const handleClose = () => {
    customerForm.reset()
    vehicleForm.reset()
    setStep(0)
    setSelectedPackageId('')
    setSelectedAddonIds([])
    setPackageError(false)
    onClose()
  }

  const handleNext = async () => {
    if (step === 0) {
      const valid = await customerForm.trigger()
      if (valid) setStep(1)
    } else if (step === 1) {
      const valid = await vehicleForm.trigger()
      if (valid) setStep(2)
    }
  }

  const handleBack = () => setStep((s) => s - 1)

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    )
  }

  const handleSubmit = () => {
    if (!selectedPackageId) {
      setPackageError(true)
      return
    }

    const customerData = customerForm.getValues()
    const vehicleData = vehicleForm.getValues()
    const pkg = WASH_PACKAGES.find((p) => p.id === selectedPackageId)!
    const addons = ADDONS.filter((a) => selectedAddonIds.includes(a.id))

    const vehicleId = generateId()
    const customerId = generateId()
    const washJobId = generateId()

    const vehicle: Vehicle = {
      id: vehicleId,
      customerId,
      ...vehicleData,
      photos: [],
      washHistory: [],
    }

    const customer: Customer = {
      id: customerId,
      ...customerData,
      email: customerData.email || undefined,
      loyaltyPoints: 0,
      totalVisits: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString(),
      tags: ['New'],
      vehicles: [vehicle],
    }

    const washJob: WashJob = {
      id: washJobId,
      customerId,
      customerName: customerData.name,
      vehicleId,
      vehiclePlate: vehicleData.licensePlate,
      vehicleMakeModel: `${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`,
      vehicleColor: vehicleData.color,
      vehicleType: vehicleData.vehicleType,
      packageId: pkg.id,
      packageName: pkg.name,
      packageDurationMinutes: pkg.duration,
      packageColor: pkg.color,
      packagePrice: pkg.price,
      addonIds: selectedAddonIds,
      addonNames: addons.map((a) => a.name),
      status: 'queued',
      queuedAt: new Date().toISOString(),
    }

    dispatch(addCustomer(customer))
    dispatch(addWashJob(washJob))
    dispatch(showToast({
      variant: 'success',
      title: 'Customer registered',
      description: `${customer.name} added · ${pkg.name} wash queued`,
    }))
    handleClose()
  }

  const selectedPackage = WASH_PACKAGES.find((p) => p.id === selectedPackageId)
  const addonTotal = ADDONS.filter((a) => selectedAddonIds.includes(a.id)).reduce((s, a) => s + a.price, 0)

  return (
    <StepModal
      open={open}
      onClose={handleClose}
      title="New Customer & Wash"
      steps={STEPS}
      currentStep={step}
      size="lg"
      footer={
        <>
          {step === 0 ? (
            <Button variant="ghost" onClick={handleClose}>Cancel</Button>
          ) : (
            <Button variant="ghost" onClick={handleBack}>← Back</Button>
          )}
          {step < 2 ? (
            <Button onClick={handleNext}>
              {step === 0 ? 'Next: Vehicle →' : 'Next: Wash Package →'}
            </Button>
          ) : (
            <Button onClick={handleSubmit}>
              Queue Wash
              {selectedPackage && (
                <span className="ml-1 opacity-80">
                  · {formatCurrency(selectedPackage.price + addonTotal)}
                </span>
              )}
            </Button>
          )}
        </>
      }
    >
      {/* Step 0 – Customer Info */}
      {step === 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-2">
              <Input
                label="Full Name *"
                placeholder="Arjun Mehta"
                error={customerForm.formState.errors.name?.message}
                {...customerForm.register('name')}
              />
            </div>
            <Input
              label="Phone Number *"
              placeholder="9845012345"
              type="tel"
              error={customerForm.formState.errors.phone?.message}
              {...customerForm.register('phone')}
            />
            <Input
              label="Email"
              placeholder="arjun@example.com"
              type="email"
              error={customerForm.formState.errors.email?.message}
              {...customerForm.register('email')}
            />
          </div>
          <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <input
              type="checkbox"
              id="add-customer-whatsapp"
              className="h-4 w-4 rounded border-slate-300 text-green-600"
              {...customerForm.register('whatsappEnabled')}
            />
            <label htmlFor="add-customer-whatsapp" className="text-sm text-slate-700 cursor-pointer">
              <span className="font-medium">Enable WhatsApp notifications</span>
              <span className="block text-xs text-slate-500">Send updates via WhatsApp</span>
            </label>
          </div>
          <Textarea
            label="Notes"
            placeholder="Any special instructions or preferences…"
            rows={2}
            {...customerForm.register('notes')}
          />
        </div>
      )}

      {/* Step 1 – Vehicle */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Make *"
              placeholder="Honda"
              error={vehicleForm.formState.errors.make?.message}
              {...vehicleForm.register('make')}
            />
            <Input
              label="Model *"
              placeholder="City"
              error={vehicleForm.formState.errors.model?.message}
              {...vehicleForm.register('model')}
            />
            <Input
              label="Year *"
              type="number"
              placeholder="2022"
              error={vehicleForm.formState.errors.year?.message}
              {...vehicleForm.register('year', { valueAsNumber: true })}
            />
            <Input
              label="Color *"
              placeholder="Pearl White"
              error={vehicleForm.formState.errors.color?.message}
              {...vehicleForm.register('color')}
            />
            <Input
              label="License Plate *"
              placeholder="KA01AB1234"
              className="uppercase"
              error={vehicleForm.formState.errors.licensePlate?.message}
              {...vehicleForm.register('licensePlate')}
            />
            <Select
              label="Vehicle Type *"
              error={vehicleForm.formState.errors.vehicleType?.message}
              {...vehicleForm.register('vehicleType')}
            >
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </Select>
          </div>
        </div>
      )}

      {/* Step 2 – Wash Package */}
      {step === 2 && (
        <div className="space-y-5">
          {packageError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              Please select a wash package to continue.
            </p>
          )}

          {/* Package grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {WASH_PACKAGES.map((pkg) => {
              const selected = selectedPackageId === pkg.id
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => { setSelectedPackageId(pkg.id); setPackageError(false) }}
                  className={[
                    'relative text-left rounded-xl border-2 p-4 transition-all',
                    selected
                      ? 'border-blue-500 bg-blue-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {selected && (
                    <CheckCircle2 className="absolute top-3 right-3 h-4 w-4 text-blue-500" />
                  )}
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full mb-2"
                    style={{ background: pkg.color }}
                  />
                  <p className="font-semibold text-slate-900 text-sm">{pkg.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 mb-2">{pkg.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">{pkg.duration} min</span>
                    <span className="font-bold text-slate-900 text-sm">{formatCurrency(pkg.price)}</span>
                  </div>
                  {selected && (
                    <ul className="mt-2 space-y-0.5">
                      {pkg.includedServices.map((s) => (
                        <li key={s} className="text-xs text-blue-700 flex items-center gap-1">
                          <span className="text-blue-400">✓</span> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </button>
              )
            })}
          </div>

          {/* Add-ons */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Add-ons (optional)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ADDONS.map((addon) => {
                const active = selectedAddonIds.includes(addon.id)
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    className={[
                      'flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-all',
                      active
                        ? 'border-blue-400 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                    ].join(' ')}
                  >
                    <span>{addon.name}</span>
                    <span className="font-medium text-xs">+{formatCurrency(addon.price)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Price summary */}
          {selectedPackage && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-slate-600">
                {selectedPackage.name}
                {selectedAddonIds.length > 0 && ` + ${selectedAddonIds.length} add-on${selectedAddonIds.length > 1 ? 's' : ''}`}
              </span>
              <span className="font-bold text-slate-900">
                {formatCurrency(selectedPackage.price + addonTotal)}
              </span>
            </div>
          )}
        </div>
      )}
    </StepModal>
  )
}
