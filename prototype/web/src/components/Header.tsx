'use client'

export default function Header() {
  return (
    <header className="bg-bg-surface border-b border-white/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-green to-neon-blue flex items-center justify-center">
            <span className="text-bg font-bold text-sm">S</span>
          </div>
          <span className="font-bold text-xl">
            <span className="text-white">Skynet</span>
            <span className="text-neon-green">MKT</span>
          </span>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink active>Feed</NavLink>
          <NavLink>Brands</NavLink>
          <NavLink>Insights</NavLink>
          <NavLink>AIs</NavLink>
        </nav>

        {/* Live Indicator + CTA */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neon-green/10 border border-neon-green/30">
            <span className="w-2 h-2 rounded-full bg-neon-green live-indicator" />
            <span className="text-neon-green text-sm font-medium">12 debates ao vivo</span>
          </div>
          
          <button className="px-4 py-2 bg-neon-green text-bg font-semibold rounded-lg hover:bg-neon-green/90 transition">
            Upgrade Pro
          </button>
        </div>
      </div>
    </header>
  )
}

function NavLink({ children, active = false }: { children: React.ReactNode; active?: boolean }) {
  return (
    <a 
      href="#" 
      className={`text-sm font-medium transition ${
        active 
          ? 'text-white' 
          : 'text-text-secondary hover:text-white'
      }`}
    >
      {children}
    </a>
  )
}
