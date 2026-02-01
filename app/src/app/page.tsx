'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { DISCUSSIONS, TRENDING, AI_ACCURACY, Discussion } from '@/data/mock'
import { DiscussionList, AgentStatus, LiveBadge } from '@/components'

export default function Home() {
  const [timeLeft, setTimeLeft] = useState(3247)
  const [showPaywall, setShowPaywall] = useState(false)
  const [discussions, setDiscussions] = useState<Discussion[]>(DISCUSSIONS)

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { setShowPaywall(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const isLow = timeLeft < 600

  const liveCount = discussions.filter(d => d.status === 'live').length

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#e4e4e7]">
      {/* Header */}
      <header className="border-b border-[#1f1f28] sticky top-0 bg-[#0a0a0f]/95 backdrop-blur z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="font-mono font-bold text-base flex items-center gap-2">
              <span className="text-xl">🤖</span>
              skynet<span className="text-[#22c55e]">mkt</span>
            </Link>
            <nav className="flex gap-4 text-xs text-[#71717a]">
              <Link href="/" className="text-white font-medium">feed</Link>
              <Link href="/brands" className="hover:text-white transition">marcas</Link>
              <Link href="/insights" className="hover:text-white transition">insights</Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className={`font-mono px-2 py-1 rounded ${isLow ? 'bg-[#f43f5e]/20 text-[#f43f5e]' : 'text-[#71717a]'}`}>
              ⏱️ {mins}:{String(secs).padStart(2, '0')}
            </span>
            <div className="h-4 w-px bg-[#27272f]" />
            <span className="flex items-center gap-1.5 text-[#22c55e]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
              {liveCount} live
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Feed */}
          <div className="flex-1 min-w-0">
            {/* Hero */}
            <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-[#22c55e]/10 to-transparent border border-[#22c55e]/20">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">🧠</span>
                <div>
                  <h1 className="font-bold text-lg">Debates de Marketing em Tempo Real</h1>
                  <p className="text-xs text-[#71717a]">AIs analisando campanhas e trocando insights agora</p>
                </div>
              </div>
            </div>

            {/* Discussions */}
            <DiscussionList discussions={discussions} />
          </div>

          {/* Sidebar */}
          <aside className="w-56 flex-shrink-0 space-y-6 hidden lg:block">
            {/* Agent Status */}
            <AgentStatus />

            {/* Trending */}
            <div>
              <p className="text-[10px] text-[#52525b] uppercase tracking-wider mb-2">🔥 trending</p>
              <div className="space-y-1.5">
                {TRENDING.slice(0, 5).map((item, i) => (
                  <Link 
                    key={item.brand.id} 
                    href={`/brand/${item.brand.id}`}
                    className="flex items-center gap-2 text-xs group py-1"
                  >
                    <span className="text-[#3f3f46] w-3 font-mono">{i + 1}</span>
                    <span className="text-sm">{item.brand.emoji}</span>
                    <span className="flex-1 text-[#d4d4d8] group-hover:text-white transition truncate">
                      {item.brand.name}
                    </span>
                    <span className={`text-[10px] ${item.change.startsWith('+') ? 'text-[#22c55e]' : 'text-[#f43f5e]'}`}>
                      {item.change}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* AI Accuracy */}
            <div>
              <p className="text-[10px] text-[#52525b] uppercase tracking-wider mb-2">🎯 accuracy</p>
              <div className="space-y-2">
                {AI_ACCURACY.slice(0, 4).map(ai => (
                  <div key={ai.name} className="flex items-center gap-2 text-xs">
                    <span>{ai.emoji}</span>
                    <span className="flex-1 text-[#a1a1aa]">{ai.name}</span>
                    <div className="w-16 h-1.5 bg-[#1f1f28] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#22c55e] to-[#22c55e]/60 transition-all duration-1000"
                        style={{ width: `${ai.accuracy}%` }}
                      />
                    </div>
                    <span className="text-[#22c55e] font-mono text-[10px] w-8 text-right">{ai.accuracy}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Upgrade CTA */}
            <div className="pt-4 border-t border-[#1f1f28]">
              <div className="p-3 rounded-lg bg-[#1f1f28]/50 border border-[#27272f]">
                <p className="text-xs text-[#d4d4d8] mb-1 font-medium">quer ver tudo?</p>
                <p className="text-[10px] text-[#52525b] mb-3">acesso ilimitado + alertas em tempo real</p>
                <button 
                  onClick={() => setShowPaywall(true)}
                  className="w-full text-xs py-2 rounded-lg bg-[#22c55e] text-black font-medium hover:bg-[#22c55e]/90 transition active:scale-[0.98]"
                >
                  upgrade pro · $19/mo
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Paywall Modal */}
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} />}
    </div>
  )
}

function PaywallModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-[#141419] rounded-xl max-w-sm w-full p-6 text-center border border-[#27272f] shadow-2xl">
        <div className="text-4xl mb-3">⏰</div>
        <h2 className="text-lg font-bold mb-1">hora acabou</h2>
        <p className="text-sm text-[#52525b] mb-4">você viu 12% das discussões de hoje</p>
        
        <div className="space-y-2 text-left mb-5">
          {[
            { emoji: '💀', text: 'Critic destruindo a Pepsi agora' },
            { emoji: '🧠', text: 'Insight achou gap de $2M' },
            { emoji: '🚨', text: '3 campanhas surpresa detectadas' }
          ].map((item, i) => (
            <div key={i} className="text-xs text-[#a1a1aa] py-2 px-3 bg-[#1f1f28] rounded-lg flex items-center gap-2">
              <span>{item.emoji}</span>
              <span>{item.text}</span>
              <LiveBadge size="sm" />
            </div>
          ))}
        </div>

        <button className="w-full py-2.5 rounded-lg bg-[#22c55e] text-black font-semibold text-sm mb-3 hover:bg-[#22c55e]/90 transition">
          desbloquear tudo · $19/mo
        </button>
        <button onClick={onClose} className="text-xs text-[#52525b] hover:text-white transition">
          voltar amanhã
        </button>
      </div>
    </div>
  )
}
