import { cn, getInitials } from '@/lib/utils'

interface AvatarProps {
  name: string
  src?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'offline' | 'away'
  className?: string
}

const sizeConfig = {
  sm: { container: 'h-7 w-7', text: 'text-xs', dot: 'h-2 w-2' },
  md: { container: 'h-9 w-9', text: 'text-sm', dot: 'h-2.5 w-2.5' },
  lg: { container: 'h-11 w-11', text: 'text-base', dot: 'h-3 w-3' },
  xl: { container: 'h-16 w-16', text: 'text-xl', dot: 'h-3.5 w-3.5' },
}

const colorPalette = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-amber-500',
  'bg-red-500',
  'bg-teal-500',
  'bg-indigo-500',
  'bg-pink-500',
]

function getColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colorPalette[Math.abs(hash) % colorPalette.length]
}

export function Avatar({ name, src, size = 'md', status, className }: AvatarProps) {
  const { container, text, dot } = sizeConfig[size]
  const color = getColor(name)

  return (
    <div className={cn('relative shrink-0', className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn('rounded-full object-cover', container)}
        />
      ) : (
        <div
          className={cn(
            'rounded-full flex items-center justify-center text-white font-semibold select-none',
            container,
            color
          )}
        >
          <span className={text}>{getInitials(name)}</span>
        </div>
      )}
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-2 border-white',
            dot,
            {
              'bg-green-500': status === 'online',
              'bg-slate-400': status === 'offline',
              'bg-amber-500': status === 'away',
            }
          )}
        />
      )}
    </div>
  )
}
