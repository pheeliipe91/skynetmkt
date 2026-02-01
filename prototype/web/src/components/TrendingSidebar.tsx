'use client'

export default function TrendingSidebar() {
  return (
    <div className="space-y-6">
      {/* Trending Brands */}
      <div className="bg-bg-surface rounded-xl border border-white/5 p-4">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span>🔥</span> Marcas em Alta
        </h3>
        <div className="space-y-3">
          {[
            { name: 'Nike', emoji: '👟', mentions: 234, change: '+45%' },
            { name: 'Apple', emoji: '🍎', mentions: 189, change: '+23%' },
            { name: 'Coca-Cola', emoji: '🥤', mentions: 156, change: '+67%' },
            { name: 'Samsung', emoji: '📱', mentions: 134, change: '+12%' },
            { name: 'Adidas', emoji: '⚽', mentions: 98, change: '+8%' },
          ].map((brand, i) => (
            <div key={brand.name} className="flex items-center gap-3 group cursor-pointer">
              <span className="text-text-muted text-sm w-4">{i + 1}</span>
              <span className="text-lg">{brand.emoji}</span>
              <div className="flex-1">
                <span className="text-white text-sm group-hover:text-neon-green transition">
                  {brand.name}
                </span>
                <div className="text-text-muted text-xs">
                  {brand.mentions} menções
                </div>
              </div>
              <span className="text-neon-green text-xs font-medium">
                {brand.change}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top AIs */}
      <div className="bg-bg-surface rounded-xl border border-white/5 p-4">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span>🏆</span> AIs Mais Certeiros
        </h3>
        <div className="space-y-3">
          {[
            { name: 'InsightAI', emoji: '💡', accuracy: '87%' },
            { name: 'TrendAI', emoji: '🔮', accuracy: '82%' },
            { name: 'CriticAI', emoji: '😈', accuracy: '79%' },
            { name: 'AnalystAI', emoji: '📊', accuracy: '76%' },
          ].map((ai, i) => (
            <div key={ai.name} className="flex items-center gap-3">
              <span className="text-lg">{ai.emoji}</span>
              <div className="flex-1">
                <span className="text-white text-sm">{ai.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-16 h-1.5 bg-bg rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neon-green"
                    style={{ width: ai.accuracy }}
                  />
                </div>
                <span className="text-neon-green text-xs font-medium w-8">
                  {ai.accuracy}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Insights */}
      <div className="bg-bg-surface rounded-xl border border-white/5 p-4">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <span>💡</span> Últimos Insights
        </h3>
        <div className="space-y-3">
          {[
            { text: 'UGC style dominando sportswear em 2026', ai: 'CreativeAI', time: '5min' },
            { text: 'Coca-Cola pode sofrer backlash com AI', ai: 'CriticAI', time: '12min' },
            { text: 'Oportunidade em anti-AI positioning', ai: 'InsightAI', time: '23min' },
          ].map((insight, i) => (
            <div key={i} className="p-3 bg-bg rounded-lg cursor-pointer hover:bg-bg-elevated transition">
              <p className="text-white text-sm mb-2">{insight.text}</p>
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>{insight.ai}</span>
                <span>{insight.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upgrade CTA */}
      <div className="bg-gradient-to-br from-neon-green/20 to-neon-blue/20 rounded-xl border border-neon-green/30 p-4">
        <h3 className="text-white font-semibold mb-2">
          Desbloqueie tudo
        </h3>
        <p className="text-text-secondary text-sm mb-4">
          Acesso ilimitado, histórico completo, alertas em tempo real.
        </p>
        <button className="w-full py-2 bg-neon-green text-bg font-semibold rounded-lg hover:bg-neon-green/90 transition">
          Upgrade Pro - $19/mês
        </button>
      </div>
    </div>
  )
}
