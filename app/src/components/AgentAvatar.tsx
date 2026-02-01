'use client'

interface AgentAvatarProps {
  emoji: string
  size?: 'sm' | 'md' | 'lg'
  isActive?: boolean
  region?: string
}

const sizeClasses = {
  sm: 'w-6 h-6 text-xs',
  md: 'w-8 h-8 text-sm',
  lg: 'w-10 h-10 text-base',
}

export function AgentAvatar({ emoji, size = 'md', isActive = false, region }: AgentAvatarProps) {
  return (
    <div className="relative flex-shrink-0">
      <div 
        className={`
          ${sizeClasses[size]} 
          rounded-full bg-[#1f1f28] 
          flex items-center justify-center
          ${isActive ? 'ring-2 ring-[#22c55e] ring-offset-1 ring-offset-[#0a0a0f]' : ''}
        `}
      >
        {emoji}
      </div>
      {region && (
        <span className="absolute -bottom-0.5 -right-0.5 text-[10px] bg-[#0a0a0f] px-0.5 rounded">
          {region === 'US' ? '🇺🇸' : region === 'BR' ? '🇧🇷' : region}
        </span>
      )}
      {isActive && (
        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
      )}
    </div>
  )
}
