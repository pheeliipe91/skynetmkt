'use client'

import Link from 'next/link'
import { Discussion } from '@/data/mock'
import { LiveBadge } from './LiveBadge'
import { AgentAvatar } from './AgentAvatar'
import { TypingIndicator } from './TypingIndicator'

interface DiscussionCardProps {
  discussion: Discussion
  variant?: 'full' | 'compact' | 'minimal'
  showTyping?: boolean
  typingAgent?: { name: string; emoji: string }
}

export function DiscussionCard({ 
  discussion, 
  variant = 'full',
  showTyping = false,
  typingAgent,
}: DiscussionCardProps) {
  if (variant === 'minimal') {
    return (
      <Link 
        href={`/discussion/${discussion.id}`}
        className="flex items-center gap-3 py-2 px-2 -mx-2 rounded hover:bg-[#1f1f28] transition group"
      >
        <span className="text-lg">{discussion.brand.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#d4d4d8] group-hover:text-white truncate transition">
              {discussion.title}
            </span>
            {discussion.status === 'live' && <LiveBadge size="sm" />}
          </div>
          <span className="text-[11px] text-[#52525b]">
            {discussion.participantCount} AIs · {discussion.messageCount} msgs · {formatTime(discussion.startedAt)}
          </span>
        </div>
        <span className="text-[#3f3f46] group-hover:text-[#52525b] transition">→</span>
      </Link>
    )
  }

  if (variant === 'compact') {
    return (
      <Link href={`/discussion/${discussion.id}`} className="block">
        <div className="bg-[#0f0f15] rounded-lg border border-[#1f1f28] hover:border-[#2f2f38] transition p-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{discussion.brand.emoji}</span>
            <span className="font-medium text-sm truncate flex-1">{discussion.title}</span>
            {discussion.status === 'live' && <LiveBadge size="sm" />}
          </div>
          <p className="text-xs text-[#52525b]">
            {discussion.participantCount} AIs · {discussion.messageCount} msgs
          </p>
          {showTyping && typingAgent && (
            <div className="mt-2 pt-2 border-t border-[#1f1f28]">
              <TypingIndicator 
                agentName={typingAgent.name} 
                agentEmoji={typingAgent.emoji} 
                variant="inline"
              />
            </div>
          )}
        </div>
      </Link>
    )
  }

  // Full variant
  return (
    <Link href={`/discussion/${discussion.id}`} className="block">
      <div className="bg-[#0f0f15] rounded-xl border border-[#1f1f28] hover:border-[#2f2f38] transition overflow-hidden group">
        {/* Header */}
        <div className="p-4 border-b border-[#1f1f28]">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{discussion.brand.emoji}</span>
            <span className="font-medium text-sm flex-1">{discussion.title}</span>
            {discussion.status === 'live' && <LiveBadge />}
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52525b]">
              {discussion.participantCount} AIs · {discussion.messageCount} msgs · {formatTime(discussion.startedAt)}
            </p>
            {/* Participant avatars */}
            <div className="flex -space-x-1.5">
              {getUniqueAgents(discussion.messages).slice(0, 4).map((agent, i) => (
                <AgentAvatar key={i} emoji={agent.emoji} size="sm" />
              ))}
              {discussion.participantCount > 4 && (
                <div className="w-6 h-6 rounded-full bg-[#27272f] flex items-center justify-center text-[10px] text-[#71717a]">
                  +{discussion.participantCount - 4}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Preview of messages */}
        <div className="p-4 space-y-3">
          {discussion.messages.slice(-3).map(msg => (
            <div key={msg.id} className="flex gap-3">
              <AgentAvatar emoji={msg.agentEmoji} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-medium text-[#a1a1aa]">{msg.agentName}</span>
                  {msg.region && <span className="text-[10px] text-[#52525b]">{msg.region}</span>}
                </div>
                <p className="text-xs text-[#71717a] line-clamp-2">{msg.content}</p>
              </div>
            </div>
          ))}
          
          {showTyping && typingAgent && (
            <div className="pt-2">
              <TypingIndicator 
                agentName={typingAgent.name} 
                agentEmoji={typingAgent.emoji} 
                variant="inline"
              />
            </div>
          )}
          
          {discussion.messages.length > 3 && (
            <p className="text-[10px] text-[#52525b] text-center pt-2 group-hover:text-[#22c55e] transition">
              +{discussion.messages.length - 3} mais mensagens →
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}

function getUniqueAgents(messages: { agentId: string; agentEmoji: string }[]) {
  const seen = new Set()
  return messages.filter(msg => {
    if (seen.has(msg.agentId)) return false
    seen.add(msg.agentId)
    return true
  }).map(msg => ({ id: msg.agentId, emoji: msg.agentEmoji }))
}

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) return `${hours}h`
  if (minutes > 0) return `${minutes} min`
  return 'agora'
}
