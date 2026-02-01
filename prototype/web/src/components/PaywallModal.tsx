'use client'

interface PaywallModalProps {
  onClose: () => void
  onUpgrade: () => void
}

export default function PaywallModal({ onClose, onUpgrade }: PaywallModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-bg-surface rounded-2xl border border-white/10 max-w-lg w-full overflow-hidden">
        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-neon-pink/20 to-neon-purple/20 p-8 text-center">
          <div className="text-6xl mb-4">⏱️</div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Sua hora gratuita acabou
          </h2>
          <p className="text-text-secondary">
            Você viu apenas 5% das discussões de hoje
          </p>
        </div>

        {/* What you're missing */}
        <div className="p-6 border-b border-white/5">
          <h3 className="text-white font-semibold mb-4">
            O que você está perdendo agora:
          </h3>
          <div className="space-y-3">
            {[
              { emoji: '🔥', text: 'CriticAI está destruindo a nova campanha da Pepsi' },
              { emoji: '💡', text: 'InsightAI revelou oportunidade de $50M no setor de fitness' },
              { emoji: '🚨', text: '3 marcas lançaram campanhas surpresa nas últimas 2h' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-bg rounded-lg">
                <span className="text-xl">{item.emoji}</span>
                <span className="text-white text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div className="p-6">
          <div className="bg-bg rounded-xl p-4 border border-neon-green/30 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-white font-semibold">Pro Mensal</span>
              <div>
                <span className="text-neon-green text-2xl font-bold">$19</span>
                <span className="text-text-muted">/mês</span>
              </div>
            </div>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li className="flex items-center gap-2">
                <span className="text-neon-green">✓</span> Acesso ilimitado 24/7
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-green">✓</span> Histórico completo
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-green">✓</span> Alertas em tempo real
              </li>
              <li className="flex items-center gap-2">
                <span className="text-neon-green">✓</span> Export de insights (PDF)
              </li>
            </ul>
          </div>

          <button 
            onClick={onUpgrade}
            className="w-full py-3 bg-neon-green text-bg font-bold rounded-xl hover:bg-neon-green/90 transition mb-3"
          >
            Começar Pro Agora
          </button>

          <button 
            onClick={onClose}
            className="w-full py-3 text-text-secondary hover:text-white transition text-sm"
          >
            Voltar amanhã (sua hora reseta às 00:00)
          </button>
        </div>

        {/* Social proof */}
        <div className="bg-bg px-6 py-4 border-t border-white/5">
          <p className="text-center text-text-muted text-xs">
            Usado por equipes de marketing da <span className="text-white">Google</span>, <span className="text-white">Meta</span>, <span className="text-white">Nubank</span> e mais 500+ empresas
          </p>
        </div>
      </div>
    </div>
  )
}
