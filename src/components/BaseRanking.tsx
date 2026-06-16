import React from 'react'
import type { TrainingBase } from '../types'

interface BaseRankingProps {
  data: TrainingBase[]
  onBaseClick?: (base: TrainingBase) => void
  highlightIndex?: number
}

const BaseRanking: React.FC<BaseRankingProps> = ({ data, onBaseClick, highlightIndex }) => {
  const maxCount = Math.max(...data.map(d => d.robotCount))
  const rankColors = ['#fbbf24', '#94a3b8', '#b45309']

  return (
    <div className="h-full flex flex-col gap-2 overflow-y-auto pr-1">
      {data.map((base, index) => {
        const progress = (base.robotCount / maxCount) * 100
        const isHighlight = highlightIndex === index
        
        return (
          <div
            key={base.id}
            onClick={() => onBaseClick?.(base)}
            className={`relative flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all duration-300 ${
              isHighlight
                ? 'bg-cyan-500/15 border border-cyan-400/40 -mx-1'
                : 'hover:bg-cyan-500/10 border border-transparent'
            }`}
          >
            <div
              className={`flex-shrink-0 w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center text-xs md:text-sm font-bold ${
                index < 3 ? 'text-white' : 'text-cyan-400 bg-cyan-950/50'
              }`}
              style={{
                background: index < 3
                  ? `linear-gradient(135deg, ${rankColors[index]}, ${rankColors[index]}80)`
                  : undefined,
                boxShadow: index < 3 ? `0 0 12px ${rankColors[index]}60` : undefined
              }}
            >
              {index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-sm font-semibold truncate ${isHighlight ? 'text-cyan-300' : 'text-cyan-100'}`}>
                  {base.name}
                </span>
                <span className="text-xs md:text-sm font-bold text-cyan-300 ml-2 flex-shrink-0">
                  {base.robotCount.toLocaleString()} 台
                </span>
              </div>
              <div className="h-1.5 bg-cyan-950/50 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    isHighlight ? 'bg-gradient-to-r from-cyan-400 to-emerald-400' : 'bg-gradient-to-r from-cyan-500 to-cyan-400'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between mt-1 text-[10px] md:text-xs text-cyan-500/60">
                <span>{base.province} · {base.city}</span>
                <span>容量 {base.capacity} 台</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default BaseRanking
