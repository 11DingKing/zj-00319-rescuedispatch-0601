import React from 'react'

interface PanelProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  headerExtra?: React.ReactNode
  onClick?: () => void
}

const Panel: React.FC<PanelProps> = ({
  title,
  subtitle,
  children,
  className = '',
  headerExtra,
  onClick
}) => {
  return (
    <div
      className={`tech-panel rounded-lg p-4 flex flex-col ${onClick ? 'cursor-pointer hover:border-cyan-400/50 transition-all duration-300' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="corner-tl" />
      <div className="corner-tr" />
      <div className="corner-bl" />
      <div className="corner-br" />
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-cyber-border/30">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
          <h3 className="text-base md:text-lg font-bold text-cyan-300 glow-text tracking-wide">{title}</h3>
          {subtitle && <span className="text-xs text-cyan-500/60 ml-2">{subtitle}</span>}
        </div>
        {headerExtra}
      </div>
      <div className="flex-1 min-h-0 overflow-hidden">
        {children}
      </div>
    </div>
  )
}

export default Panel
