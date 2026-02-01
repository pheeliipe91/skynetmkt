'use client'

interface LiveBadgeProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'live' | 'recording' | 'completed'
}

export function LiveBadge({ size = 'md', variant = 'live' }: LiveBadgeProps) {
  const sizeClasses = {
    sm: 'text-[9px] px-1 py-0.5',
    md: 'text-[10px] px-1.5 py-0.5',
    lg: 'text-xs px-2 py-1',
  }

  const dotSizes = {
    sm: 'w-1 h-1',
    md: 'w-1 h-1',
    lg: 'w-1.5 h-1.5',
  }

  const variants = {
    live: {
      bg: 'bg-[#22c55e]/20',
      text: 'text-[#22c55e]',
      dot: 'bg-[#22c55e]',
      label: 'LIVE',
    },
    recording: {
      bg: 'bg-[#f43f5e]/20',
      text: 'text-[#f43f5e]',
      dot: 'bg-[#f43f5e]',
      label: 'REC',
    },
    completed: {
      bg: 'bg-[#52525b]/20',
      text: 'text-[#71717a]',
      dot: 'bg-[#71717a]',
      label: 'ENDED',
    },
  }

  const v = variants[variant]

  return (
    <span className={`${sizeClasses[size]} ${v.bg} ${v.text} font-medium rounded flex items-center gap-1`}>
      <span className={`${dotSizes[size]} rounded-full ${v.dot} ${variant === 'live' ? 'animate-pulse' : ''}`} />
      {v.label}
    </span>
  )
}
