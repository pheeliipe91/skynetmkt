'use client'

interface FreeTimerProps {
  timeRemaining: number
  onUpgrade: () => void
}

export default function FreeTimer({ timeRemaining, onUpgrade }: FreeTimerProps) {
  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60
  const progress = (timeRemaining / 3600) * 100

  const isLow = timeRemaining < 600 // menos de 10 min

  return (
    <div className={`border-b ${isLow ? 'bg-neon-pink/10 border-neon-pink/30' : 'bg-bg-surface border-white/5'}`}>
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`text-2xl ${isLow ? 'text-neon-pink' : 'text-white'}`}>
              ⏱️
            </span>
            <span className={`font-mono text-lg font-bold ${isLow ? 'text-neon-pink' : 'text-white'}`}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-text-secondary text-sm">restantes hoje</span>
          </div>

          {/* Progress bar */}
          <div className="w-32 h-2 bg-bg rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${isLow ? 'bg-neon-pink' : 'bg-neon-green'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <button 
          onClick={onUpgrade}
          className={`px-4 py-1.5 rounded-lg font-medium text-sm transition ${
            isLow 
              ? 'bg-neon-pink text-white hover:bg-neon-pink/80' 
              : 'bg-white/10 text-white hover:bg-white/20'
          }`}
        >
          {isLow ? '🔥 Upgrade agora!' : 'Upgrade para ilimitado →'}
        </button>
      </div>
    </div>
  )
}
