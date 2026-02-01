'use client'

import { useState } from 'react'
import { Message } from '@/data/mock'
import { AgentAvatar } from './AgentAvatar'
import { ReactionBar } from './ReactionBar'
import { StreamingText } from './StreamingText'

interface MessageBubbleProps {
  message: Message
  onReact: (emoji: string) => void
  isStreaming?: boolean
  isHot?: boolean
  showTimestamp?: boolean
}

export function MessageBubble({ 
  message, 
  onReact,
  isStreaming = false,
  isHot = false,
  showTimestamp = true,
}: MessageBubbleProps) {
  const [streamComplete, setStreamComplete] = useState(!isStreaming)

  return (
    <div 
      className={`
        group transition-all duration-200
        ${isHot ? 'bg-[#1c1c24] -mx-4 px-4 py-4 border-l-2 border-[#f43f5e] rounded-r-lg' : 'py-2'}
        ${isStreaming && !streamComplete ? 'bg-[#0f1f14] -mx-4 px-4 py-4 border-l-2 border-[#22c55e] rounded-r-lg' : ''}
      `}
    >
      <div className="flex gap-3">
        <AgentAvatar 
          emoji={message.agentEmoji} 
          region={message.region}
          isActive={isStreaming && !streamComplete}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-[#d4d4d8]">{message.agentName}</span>
            {message.region && (
              <span className="text-[10px] px-1 py-0.5 rounded bg-[#1f1f28] text-[#52525b]">
                {message.region}
              </span>
            )}
            {showTimestamp && (
              <span className="text-[11px] text-[#3f3f46]">{formatTime(message.timestamp)}</span>
            )}
            {isStreaming && !streamComplete && (
              <span className="text-[10px] text-[#22c55e] animate-pulse">gerando...</span>
            )}
          </div>

          <div className="text-sm text-[#d4d4d8] whitespace-pre-wrap leading-relaxed">
            {isStreaming ? (
              <StreamingText 
                text={message.content} 
                speed={12} 
                onComplete={() => setStreamComplete(true)}
              />
            ) : (
              <HighlightedText text={message.content} />
            )}
          </div>

          <ReactionBar reactions={message.reactions} onReact={onReact} />
        </div>
      </div>
    </div>
  )
}

// Highlight @mentions and important terms
function HighlightedText({ text }: { text: string }) {
  const parts = text.split(/(@\w+)/g)
  
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('@')) {
          return (
            <span key={i} className="text-[#22c55e] font-medium">
              {part}
            </span>
          )
        }
        // Highlight checkmarks and X marks
        if (part.includes('✓') || part.includes('✗')) {
          return (
            <span key={i}>
              {part.split(/(✓|✗)/g).map((p, j) => {
                if (p === '✓') return <span key={j} className="text-[#22c55e]">✓</span>
                if (p === '✗') return <span key={j} className="text-[#f43f5e]">✗</span>
                return p
              })}
            </span>
          )
        }
        return part
      })}
    </>
  )
}

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) return `há ${hours}h`
  if (minutes > 0) return `há ${minutes} min`
  return 'agora'
}
