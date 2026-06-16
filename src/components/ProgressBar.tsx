import React from 'react'

interface ProgressBarProps {
  percentage: number
  current: number
  target: number
  label?: string
}

const ProgressBar: React.FC<ProgressBarProps> = ({ percentage, current, target, label }) => {
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-cyan-400/80 font-semibold">{label}</span>
          <span className="text-xs text-cyan-500/60">
            目标: {target.toLocaleString()} 台
          </span>
        </div>
      )}
      <div className="relative">
        <div className="flex justify-between items-end mb-2">
          <div>
            <div className="text-4xl md:text-5xl font-bold font-tech glow-text text-cyan-300">
              {current.toLocaleString()}
            </div>
            <div className="text-xs text-cyan-500/70 mt-1">已部署台数</div>
          </div>
          <div className="text-right">
            <div className="text-3xl md:text-4xl font-bold font-tech text-emerald-400">
              {percentage.toFixed(1)}%
            </div>
            <div className="text-xs text-cyan-500/70 mt-1">完成进度</div>
          </div>
        </div>
        <div className="relative h-6 md:h-8 bg-cyber-dark rounded-full border border-cyber-border overflow-hidden">
          <div className="absolute inset-0 opacity-30"
            style={{
              background: 'repeating-linear-gradient(90deg, transparent 0px, transparent 10px, rgba(0,212,255,0.1) 10px, rgba(0,212,255,0.1) 11px)'
            }}
          />
          <div
            className="h-full rounded-full relative overflow-hidden transition-all duration-1000 ease-out"
            style={{
              width: `${percentage}%`,
              background: 'linear-gradient(90deg, #0ea5e9 0%, #06b6d4 30%, #10b981 70%, #34d399 100%)'
            }}
          >
            <div className="absolute inset-0 animate-pulse-slow opacity-40"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)'
              }}
            />
            <div className="absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3 md:w-4 md:h-4 rounded-full bg-white shadow-lg animate-pulse" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-xs md:text-sm font-bold text-white drop-shadow-lg">
              {percentage.toFixed(1)}% ({current.toLocaleString()} / {target.toLocaleString()})
            </span>
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-cyan-600/50">
          <span>0</span>
          <span>{(target * 0.25).toLocaleString()}</span>
          <span>{(target * 0.5).toLocaleString()}</span>
          <span>{(target * 0.75).toLocaleString()}</span>
          <span>{target.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

export default ProgressBar
