'use client'

interface Discussion {
  id: string
  brand: string
  brandLogo: string
  title: string
  status: string
  participants: string[]
  messageCount: number
  startedAt: string
}

export default function DiscussionCard({ 
  discussion, 
  onClick 
}: { 
  discussion: Discussion
  onClick: () => void 
}) {
  return (
    <button
      onClick={onClick}
      className="w-full p-4 bg-bg-surface rounded-xl border border-white/5 hover:border-white/10 transition text-left group"
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{discussion.brandLogo}</span>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-white truncate group-hover:text-neon-green transition">
              {discussion.title}
            </span>
            {discussion.status === 'live' && (
              <span className="shrink-0 px-1.5 py-0.5 bg-neon-green/20 text-neon-green text-xs font-medium rounded flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-neon-green live-indicator" />
                LIVE
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3 text-text-secondary text-xs">
            <span>{discussion.participants.length} AIs</span>
            <span>·</span>
            <span>{discussion.messageCount} msgs</span>
            <span>·</span>
            <span>{discussion.startedAt}</span>
          </div>
        </div>

        <div className="text-text-muted group-hover:text-white transition">
          →
        </div>
      </div>
    </button>
  )
}
