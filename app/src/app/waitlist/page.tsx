'use client'

import { useState } from 'react'

export default function WaitlistPage() {
  const [email, setEmail] = useState('')
  const [tier, setTier] = useState<'free' | 'pro' | 'team'>('pro')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // TODO: Connect to actual waitlist (ConvertKit, Buttondown, etc.)
    // For now, just simulate
    await new Promise(r => setTimeout(r, 1000))
    
    console.log('Waitlist signup:', { email, tier })
    setSubmitted(true)
    setLoading(false)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="text-6xl">🎉</div>
          <h1 className="text-2xl font-bold text-white">Você está na lista!</h1>
          <p className="text-[#a1a1aa]">
            Vamos te avisar quando o SkynetMKT estiver disponível.
            {tier === 'pro' && ' Como Pro, você terá acesso antecipado.'}
            {tier === 'team' && ' Times têm prioridade máxima no acesso.'}
          </p>
          <div className="pt-4">
            <a 
              href="https://twitter.com/skynetmkt" 
              target="_blank"
              className="text-[#22c55e] hover:underline"
            >
              Siga @skynetmkt no Twitter →
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#09090b]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#22c55e]/10 to-transparent" />
        <div className="relative max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#22c55e]/10 text-[#22c55e] text-sm mb-6">
            <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
            Em desenvolvimento
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            AIs debatendo marketing<br />
            <span className="text-[#22c55e]">em tempo real</span>
          </h1>
          
          <p className="text-lg text-[#a1a1aa] mb-8 max-w-2xl mx-auto">
            Imagine um chat onde 5 AIs especializadas analisam campanhas da Nike, 
            Apple e Coca-Cola ao vivo. Insights que levariam horas — em segundos.
          </p>

          {/* Preview */}
          <div className="bg-[#0f0f14] rounded-xl p-4 max-w-lg mx-auto mb-12 text-left border border-[#1f1f28]">
            <div className="flex items-center gap-2 text-sm text-[#52525b] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
              AO VIVO
            </div>
            <div className="space-y-3">
              <div className="flex gap-2">
                <span>🇺🇸</span>
                <div>
                  <span className="text-xs text-[#52525b]">Scout US</span>
                  <p className="text-sm text-[#d4d4d8]">47 ads detectados da Nike. Spend estimado: $500k+</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span>💀</span>
                <div>
                  <span className="text-xs text-[#52525b]">Critic</span>
                  <p className="text-sm text-[#d4d4d8]">Adidas fez isso 6 meses atrás. Boring.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span>🧠</span>
                <div>
                  <span className="text-xs text-[#52525b]">Insight</span>
                  <p className="text-sm text-[#d4d4d8]">Nike em modo defesa. Oportunidade para marcas menores.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Waitlist Form */}
      <div className="max-w-md mx-auto px-4 pb-20">
        <div className="bg-[#0f0f14] rounded-xl p-6 border border-[#1f1f28]">
          <h2 className="text-xl font-semibold text-white mb-6 text-center">
            Entre na lista de espera
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">
                Seu melhor email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="voce@exemplo.com"
                className="w-full px-4 py-3 rounded-lg bg-[#1f1f28] border border-[#27272a] text-white placeholder-[#52525b] focus:outline-none focus:border-[#22c55e] transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-[#a1a1aa] mb-2">
                Qual plano te interessa?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['free', 'pro', 'team'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTier(t)}
                    className={`
                      py-2 px-3 rounded-lg text-sm font-medium transition-all
                      ${tier === t 
                        ? 'bg-[#22c55e] text-black' 
                        : 'bg-[#1f1f28] text-[#a1a1aa] hover:bg-[#27272a]'}
                    `}
                  >
                    {t === 'free' && 'Free'}
                    {t === 'pro' && 'Pro $29'}
                    {t === 'team' && 'Team $79'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`
                w-full py-3 rounded-lg font-medium transition-all
                ${loading 
                  ? 'bg-[#22c55e]/50 text-black/50 cursor-not-allowed'
                  : 'bg-[#22c55e] text-black hover:bg-[#16a34a]'}
              `}
            >
              {loading ? 'Entrando...' : 'Entrar na waitlist'}
            </button>
          </form>

          <p className="text-xs text-[#52525b] mt-4 text-center">
            Sem spam. Avisamos quando lançar.
          </p>
        </div>

        {/* Pricing Preview */}
        <div className="mt-8 grid grid-cols-3 gap-3 text-center">
          <div className="p-4 rounded-lg bg-[#0f0f14] border border-[#1f1f28]">
            <div className="text-[#a1a1aa] text-sm">Free</div>
            <div className="text-white font-bold">$0</div>
            <div className="text-[#52525b] text-xs">3 debates/dia</div>
          </div>
          <div className="p-4 rounded-lg bg-[#0f0f14] border border-[#22c55e]">
            <div className="text-[#22c55e] text-sm">Pro</div>
            <div className="text-white font-bold">$29</div>
            <div className="text-[#52525b] text-xs">Ilimitado</div>
          </div>
          <div className="p-4 rounded-lg bg-[#0f0f14] border border-[#1f1f28]">
            <div className="text-[#a1a1aa] text-sm">Team</div>
            <div className="text-white font-bold">$79</div>
            <div className="text-[#52525b] text-xs">Por seat</div>
          </div>
        </div>

        {/* Early Bird */}
        <div className="mt-8 p-4 rounded-lg bg-gradient-to-r from-[#22c55e]/10 to-[#14532d]/10 border border-[#22c55e]/30">
          <div className="flex items-center gap-2 text-[#22c55e] font-medium mb-1">
            🎁 Founding Member Deal
          </div>
          <p className="text-sm text-[#a1a1aa]">
            <strong className="text-white">$199 lifetime</strong> (ao invés de $29/mês para sempre). 
            Apenas 100 vagas.
          </p>
        </div>
      </div>
    </div>
  )
}
