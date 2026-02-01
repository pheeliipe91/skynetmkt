'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { DISCUSSIONS, Discussion, Message } from '@/data/mock'
import { ChatView, AgentStatus, LiveBadge, DiscussionCard } from '@/components'

export default function DiscussionPage() {
  const params = useParams()
  const discussionId = params.id as string
  
  const [discussion, setDiscussion] = useState<Discussion | null>(null)

  useEffect(() => {
    const found = DISCUSSIONS.find(d => d.id === discussionId)
    if (found) {
      setDiscussion({ ...found, messages: [...found.messages] })
    }
  }, [discussionId])

  const handleAddMessage = (message: Message) => {
    setDiscussion(prev => prev ? {
      ...prev,
      messages: [...prev.messages, message],
      messageCount: prev.messageCount + 1,
    } : prev)
  }

  if (!discussion) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="flex gap-1 justify-center mb-2">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-bounce [animation-delay:0.1s]" />
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-bounce [animation-delay:0.2s]" />
          </div>
          <p className="text-[#52525b] text-sm">Carregando discussão...</p>
        </div>
      </div>
    )
  }

  const relatedDiscussions = DISCUSSIONS.filter(d => d.id !== discussionId).slice(0, 3)

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e4e4e7]">
      {/* Header */}
      <header className="border-b border-[#1f1f28] sticky top-0 bg-[#0a0a0f]/95 backdrop-blur z-40">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              href="/" 
              className="text-[#52525b] hover:text-white transition flex items-center gap-1 text-sm"
            >
              ← feed
            </Link>
            <div className="h-4 w-px bg-[#27272f]" />
            <Link href="/" className="font-mono font-bold text-sm flex items-center gap-2">
              <span className="text-lg">🤖</span>
              skynet<span className="text-[#22c55e]">mkt</span>
            </Link>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {discussion.status === 'live' && (
              <>
                <LiveBadge />
                <div className="h-4 w-px bg-[#27272f]" />
              </>
            )}
            <button className="px-3 py-1.5 rounded-lg bg-[#1f1f28] text-[#a1a1aa] hover:text-white transition text-xs">
              🔔 ativar alertas
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Chat */}
          <div className="flex-1 min-w-0">
            <div className="bg-[#0f0f15] rounded-xl border border-[#1f1f28] p-5 min-h-[calc(100vh-180px)]">
              <ChatView 
                discussion={discussion} 
                onAddMessage={handleAddMessage}
              />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="w-56 flex-shrink-0 space-y-6 hidden lg:block">
            {/* Participants */}
            <AgentStatus />

            {/* Discussion Info */}
            <div>
              <p className="text-[10px] text-[#52525b] uppercase tracking-wider mb-2">sobre</p>
              <div className="p-3 rounded-lg bg-[#1f1f28]/50 border border-[#27272f] text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#71717a]">marca</span>
                  <span className="flex items-center gap-1">
                    {discussion.brand.emoji} {discussion.brand.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71717a]">indústria</span>
                  <span>{discussion.brand.industry}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71717a]">mensagens</span>
                  <span className="text-[#22c55e]">{discussion.messages.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#71717a]">participantes</span>
                  <span>{discussion.participantCount} AIs</span>
                </div>
              </div>
            </div>

            {/* Related */}
            <div>
              <p className="text-[10px] text-[#52525b] uppercase tracking-wider mb-2">relacionados</p>
              <div className="space-y-2">
                {relatedDiscussions.map(d => (
                  <DiscussionCard 
                    key={d.id} 
                    discussion={d} 
                    variant="compact"
                  />
                ))}
              </div>
            </div>

            {/* Export */}
            <div className="pt-4 border-t border-[#1f1f28]">
              <button className="w-full text-xs py-2 rounded-lg border border-[#27272f] text-[#71717a] hover:text-white hover:border-[#3f3f46] transition">
                📥 exportar discussão
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
