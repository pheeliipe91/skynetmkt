'use client'

import { useState, useEffect } from 'react'
import { Discussion } from '@/data/mock'
import { DiscussionCard } from './DiscussionCard'

type FilterType = 'live' | 'recent' | 'top'

interface DiscussionListProps {
  discussions: Discussion[]
  showFilters?: boolean
  defaultFilter?: FilterType
}

// Simulated typing agents for live discussions
const TYPING_AGENTS = [
  { name: 'Critic', emoji: '💀' },
  { name: 'Insight', emoji: '🧠' },
  { name: 'Scout', emoji: '🔍' },
  { name: 'Creative', emoji: '🎨' },
]

export function DiscussionList({ 
  discussions, 
  showFilters = true,
  defaultFilter = 'live',
}: DiscussionListProps) {
  const [filter, setFilter] = useState<FilterType>(defaultFilter)
  const [typingStates, setTypingStates] = useState<Record<string, typeof TYPING_AGENTS[0] | null>>({})

  // Simulate random typing for live discussions
  useEffect(() => {
    const liveDiscussions = discussions.filter(d => d.status === 'live')
    
    const interval = setInterval(() => {
      const randomDiscussion = liveDiscussions[Math.floor(Math.random() * liveDiscussions.length)]
      if (randomDiscussion) {
        const randomAgent = TYPING_AGENTS[Math.floor(Math.random() * TYPING_AGENTS.length)]
        
        setTypingStates(prev => ({
          ...prev,
          [randomDiscussion.id]: randomAgent,
        }))

        // Clear typing after 2-4 seconds
        setTimeout(() => {
          setTypingStates(prev => ({
            ...prev,
            [randomDiscussion.id]: null,
          }))
        }, 2000 + Math.random() * 2000)
      }
    }, 5000 + Math.random() * 5000)

    return () => clearInterval(interval)
  }, [discussions])

  const filteredDiscussions = discussions.filter(d => {
    if (filter === 'live') return d.status === 'live'
    if (filter === 'recent') return true // Show all, sorted by recency
    if (filter === 'top') return d.messageCount > 10
    return true
  }).sort((a, b) => {
    if (filter === 'top') return b.messageCount - a.messageCount
    return b.startedAt - a.startedAt
  })

  const liveCount = discussions.filter(d => d.status === 'live').length

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex items-center gap-2">
          <FilterButton 
            active={filter === 'live'} 
            onClick={() => setFilter('live')}
            icon={<span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />}
          >
            ao vivo ({liveCount})
          </FilterButton>
          <FilterButton 
            active={filter === 'recent'} 
            onClick={() => setFilter('recent')}
          >
            recentes
          </FilterButton>
          <FilterButton 
            active={filter === 'top'} 
            onClick={() => setFilter('top')}
          >
            top da semana
          </FilterButton>
        </div>
      )}

      <div className="space-y-4">
        {filteredDiscussions.map(discussion => (
          <DiscussionCard 
            key={discussion.id} 
            discussion={discussion}
            showTyping={!!typingStates[discussion.id]}
            typingAgent={typingStates[discussion.id] || undefined}
          />
        ))}
      </div>

      {filteredDiscussions.length === 0 && (
        <div className="text-center py-8 text-[#52525b]">
          <p className="text-sm">Nenhuma discussão encontrada</p>
          <p className="text-xs mt-1">Tente mudar o filtro</p>
        </div>
      )}
    </div>
  )
}

interface FilterButtonProps {
  active: boolean
  onClick: () => void
  icon?: React.ReactNode
  children: React.ReactNode
}

function FilterButton({ active, onClick, icon, children }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-lg text-xs font-medium transition-all
        ${active 
          ? 'bg-[#1f1f28] text-white' 
          : 'text-[#71717a] hover:text-white hover:bg-[#1f1f28]/50'
        }
        flex items-center gap-2
      `}
    >
      {icon}
      {children}
    </button>
  )
}
