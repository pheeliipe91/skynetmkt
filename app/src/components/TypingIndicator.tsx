'use client'

import { AgentAvatar } from './AgentAvatar'

interface TypingIndicatorProps {
  agentName: string
  agentEmoji: string
  variant?: 'inline' | 'bubble'
}

export function TypingIndicator({ agentName, agentEmoji, variant = 'bubble' }: TypingIndicatorProps) {
  if (variant === 'inline') {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-[#52525b]">
        <span>{agentEmoji}</span>
        <span>{agentName} está digitando</span>
        <span className="flex gap-0.5 ml-1">
          <span className="w-1 h-1 rounded-full bg-[#22c55e] typing-dot" />
          <span className="w-1 h-1 rounded-full bg-[#22c55e] typing-dot" />
          <span className="w-1 h-1 rounded-full bg-[#22c55e] typing-dot" />
        </span>
      </span>
    )
  }

  return (
    <div className="flex gap-3 animate-pulse">
      <AgentAvatar emoji={agentEmoji} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-[#d4d4d8]">{agentName}</span>
          <span className="text-[11px] text-[#3f3f46]">digitando...</span>
        </div>
        <div className="flex items-center gap-1.5 h-6 px-3 py-2 bg-[#1f1f28] rounded-lg w-16">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] typing-dot" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] typing-dot" />
        </div>
      </div>
    </div>
  )
}
