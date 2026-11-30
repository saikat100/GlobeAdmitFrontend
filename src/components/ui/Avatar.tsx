import * as RadixAvatar from '@radix-ui/react-avatar'
import { cn } from '@/lib/utils'

const sizes = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-base', xl: 'h-20 w-20 text-xl' }

interface AvatarProps {
  src?: string
  name: string
  size?: keyof typeof sizes
  className?: string
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()

  return (
    <RadixAvatar.Root className={cn('relative flex shrink-0 overflow-hidden rounded-full', sizes[size], className)}>
      {src && (
        <RadixAvatar.Image
          src={src}
          alt={name}
          className="h-full w-full object-cover"
        />
      )}
      <RadixAvatar.Fallback className="flex h-full w-full items-center justify-center bg-indigo-700 font-display font-bold text-white">
        {initials}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  )
}
