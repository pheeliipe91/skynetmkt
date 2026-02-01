'use client'

import { useState } from 'react'

interface Reaction {
  emoji: string
  count: number
}

interface ReactionBarProps {
  reactions: Reaction[]
  onReact: (emoji: string) => void
}

const REACTION_OPTIONS = ['🔥', '💯', '🧠', '😈', '👀', '🎯', '💡', '🚀']

export function ReactionBar({ reactions, onReact }: ReactionBarProps) {
  const [showPicker, setShowPicker] = useState(false)

  return (
    <div className="flex items-center gap-1.5 mt-2">
      {reactions.map((r, i) => (
        <button
          key={i}
          onClick={() => onReact(r.emoji)}
          className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#1f1f28] text-[#a1a1aa] hover:bg-[#27272f] hover:scale-105 active:scale-95 transition-all"
        >
          {r.emoji} {r.count}
        </button>
      ))}
      
      <div className="relative">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="text-[11px] px-1.5 py-0.5 rounded-full bg-transparent text-[#3f3f46] hover:bg-[#1f1f28] hover:text-[#71717a] opacity-0 group-hover:opacity-100 transition"
        >
          +
        </button>
        
        {showPicker && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setShowPicker(false)} 
            />
            <div className="absolute bottom-full left-0 mb-1 flex gap-1 p-1.5 bg-[#1f1f28] rounded-lg border border-[#27272f] z-50 shadow-lg">
              {REACTION_OPTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => { onReact(emoji); setShowPicker(false) }}
                  className="w-7 h-7 flex items-center justify-center hover:bg-[#27272f] rounded transition hover:scale-110"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
