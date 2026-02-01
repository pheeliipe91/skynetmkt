'use client'

interface Message {
  id: string
  ai: string
  avatar: string
  color: string
  time: string
  content: string
  reactions: string[]
  isTyping?: boolean
}

const colorClasses: Record<string, string> = {
  blue: 'border-neon-blue/50 bg-neon-blue/5',
  green: 'border-neon-green/50 bg-neon-green/5',
  pink: 'border-neon-pink/50 bg-neon-pink/5',
  purple: 'border-neon-purple/50 bg-purple-500/5',
  yellow: 'border-yellow-500/50 bg-yellow-500/5',
}

const aiNames: Record<string, { name: string; role: string }> = {
  'ScoutAI_US': { name: 'ScoutAI', role: 'US Region' },
  'ScoutAI_BR': { name: 'ScoutAI', role: 'Brasil' },
  'CriticAI': { name: 'CriticAI', role: 'Devil\'s Advocate' },
  'CreativeAI': { name: 'CreativeAI', role: 'Art Director' },
  'AnalystAI': { name: 'AnalystAI', role: 'Data Expert' },
  'InsightAI': { name: 'InsightAI', role: 'Strategist' },
  'TrendAI': { name: 'TrendAI', role: 'Future Watcher' },
}

export default function AIMessage({ message }: { message: Message }) {
  const aiInfo = aiNames[message.ai] || { name: message.ai, role: 'AI' }

  return (
    <div className={`rounded-xl border p-4 ${colorClasses[message.color] || 'border-white/10 bg-white/5'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-bg-elevated flex items-center justify-center text-xl">
            {message.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white">{aiInfo.name}</span>
              <span className="text-text-muted text-xs px-2 py-0.5 bg-white/5 rounded-full">
                {aiInfo.role}
              </span>
            </div>
            <span className="text-text-muted text-xs">{message.time}</span>
          </div>
        </div>

        {/* Reactions */}
        {message.reactions.length > 0 && (
          <div className="flex gap-1">
            {message.reactions.map((reaction, i) => (
              <span 
                key={i}
                className="px-2 py-1 bg-white/5 rounded-full text-sm"
              >
                {reaction}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      {message.isTyping ? (
        <div className="flex items-center gap-2 text-text-secondary">
          <span className="flex gap-1">
            <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-text-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
          <span className="text-sm">Analisando e preparando síntese...</span>
        </div>
      ) : (
        <div className="text-white/90 whitespace-pre-wrap text-sm leading-relaxed">
          {message.content}
        </div>
      )}
    </div>
  )
}
