import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { ImagePlus, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PhotoUploadProps {
  value?: string[]
  onChange?: (photos: string[]) => void
  maxFiles?: number
  disabled?: boolean
}

export function PhotoUpload({ value = [], onChange, maxFiles = 5, disabled }: PhotoUploadProps) {
  const [previews, setPreviews] = useState<string[]>(value)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      acceptedFiles.slice(0, maxFiles - previews.length).forEach((file) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = reader.result as string
          setPreviews((prev) => {
            const next = [...prev, result]
            onChange?.(next)
            return next
          })
        }
        reader.readAsDataURL(file)
      })
    },
    [previews.length, maxFiles, onChange]
  )

  const remove = (index: number) => {
    const next = previews.filter((_, i) => i !== index)
    setPreviews(next)
    onChange?.(next)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxSize: 5 * 1024 * 1024,
    disabled: disabled || previews.length >= maxFiles,
  })

  return (
    <div className="space-y-3">
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {previews.map((src, i) => (
            <div key={i} className="relative h-20 w-20 rounded-lg overflow-hidden border border-slate-200">
              <img src={src} alt="" className="h-full w-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="absolute top-1 right-1 h-5 w-5 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {previews.length < maxFiles && !disabled && (
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors',
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
          )}
        >
          <input {...getInputProps()} />
          <ImagePlus className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm text-slate-600">
            {isDragActive ? 'Drop photos here' : 'Click or drag photos here'}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">JPG, PNG or WebP · max 5MB each</p>
        </div>
      )}
    </div>
  )
}
