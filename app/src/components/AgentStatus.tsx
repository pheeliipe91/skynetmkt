'use client'

import { useState, useEffect } from 'react'
import { AgentAvatar } from './AgentAvatar'

interface Agent {
  id: string
  name: string
  emoji: string
  status: 'idle' | 'thinking' | 'speaking' | 'listening'
  lastAction?: string
}

interface AgentStatusProps {
  agents?: Agent[]
}

const DEFAULT_AGENTS: Agent[] = [
  { id: 'scout', name: 'Scout', emoji: '🔍', status: 'listening' },
  { id: 'critic', name: 'Critic', emoji: '💀', status: 'idle' },
  { id: 'creative', name: 'Creative', emoji: '🎨', status: 'idle' },
  { id: 'insight', name: 'Insight', emoji: '🧠', status: 'thinking' },
  { id: 'trend', name: 'Trend', emoji: '🔮', status: 'idle' },
]

const STATUS_LABELS = {
  idle: { text: 'aguardando', color: 'text-[#52525b]' },
  thinking: { text: 'analisando...', color: 'text-[#f59e0b]' },
  speaking: { text: 'falando', color: 'text-[#22c55e]' },
  listening: { text: 'ouvindo', color: 'text-[#3b82f6]' },
}

export function AgentStatus({ agents = DEFAULT_AGENTS }: AgentStatusProps) {
  const [localAgents, setLocalAgents] = useState(agents)

  // Simulate status changes
  useEffect(() => {
    const interval = setInterval(() => {
      setLocalAgents(prev => {
        const randomIndex = Math.floor(Math.random() * prev.length)
        const statuses: Agent['status'][] = ['idle', 'thinking', 'speaking', 'listening']
        const newStatus = statuses[Math.floor(Math.random() * statuses.length)]
        
        return prev.map((agent, i) => 
          i === randomIndex ? { ...agent, status: newStatus } : agent
        )
      })
    }, 3000 + Math.random() * 2000)

    return () => clearInterval(interval)
  }, [])

  const activeCount = localAgents.filter(a => a.status !== 'idle').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] text-[#52525b] uppercase tracking-wider">
          agentes
        </p>
        <span className="text-[10px] text-[#52525b]">
          {activeCount} ativos
        </span>
      </div>

      <div className="space-y-2">
        {localAgents.map(agent => (
          <AgentRow key={agent.id} agent={agent} />
        ))}
      </div>
    </div>
  )
}

function AgentRow({ agent }: { agent: Agent }) {
  const statusInfo = STATUS_LABELS[agent.status]
  
  return (
    <div className="flex items-center gap-2 text-xs group">
      <AgentAvatar 
        emoji={agent.emoji} 
        size="sm" 
        isActive={agent.status === 'speaking'}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <span className="text-[#a1a1aa] truncate">{agent.name}</span>
        </div>
        <span className={`text-[10px] ${statusInfo.color} flex items-center gap-1`}>
          {agent.status === 'thinking' && (
            <span className="flex gap-0.5">
              <span className="w-1 h-1 rounded-full bg-[#f59e0b] animate-pulse" />
            </span>
          )}
          {agent.status === 'speaking' && (
            <span className="flex gap-0.5">
              <span className="w-1 h-1 rounded-full bg-[#22c55e] animate-pulse" />
            </span>
          )}
          {statusInfo.text}
        </span>
      </div>
    </div>
  )
}
