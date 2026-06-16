import React from 'react'
import type { DisasterReport } from '../types'
import { DISASTER_NAMES, SKILL_NAMES } from '../data/mockData'

interface DisasterListProps {
  data: DisasterReport[]
  selectedId?: string
  onSelect?: (disaster: DisasterReport) => void
}

const DisasterList: React.FC<DisasterListProps> = ({ data, selectedId, onSelect }) => {
  const getSeverityConfig = (severity: number) => {
    const configs = [
      { color: 'emerald', label: '一般', bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-400' },
      { color: 'cyan', label: '轻微', bg: 'bg-cyan-500/15', border: 'border-cyan-500/40', text: 'text-cyan-400' },
      { color: 'amber', label: '较大', bg: 'bg-amber-500/15', border: 'border-amber-500/40', text: 'text-amber-400' },
      { color: 'orange', label: '重大', bg: 'bg-orange-500/15', border: 'border-orange-500/40', text: 'text-orange-400' },
      { color: 'rose', label: '特别重大', bg: 'bg-rose-500/15', border: 'border-rose-500/40', text: 'text-rose-400' },
    ]
    return configs[Math.min(severity - 1, 4)]
  }

  return (
    <div className="h-full flex flex-col gap-2 overflow-y-auto pr-1">
      {data.map((disaster) => {
        const sev = getSeverityConfig(disaster.severity)
        const isSelected = selectedId === disaster.id

        return (
          <div
            key={disaster.id}
            onClick={() => onSelect?.(disaster)}
            className={`relative rounded-xl p-3 cursor-pointer transition-all duration-300 ${
              isSelected
                ? `${sev.bg} ${sev.border} border-2 shadow-lg`
                : 'bg-cyber-dark/40 border border-cyber-border/30 hover:border-cyan-500/30'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className={`px-2 py-0.5 rounded text-xs font-bold ${sev.bg} ${sev.text} ${sev.border} border`}>
                  Ⅳ级
                </div>
                <span className={`font-bold text-sm ${sev.text}`}>
                  {DISASTER_NAMES[disaster.type]}
                </span>
              </div>
              <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${sev.bg} ${sev.text}`}>
                {sev.label}
              </div>
            </div>
            <div className="text-xs text-cyan-400/70 mb-2 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {disaster.location.address}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
              <div className="text-center py-1 bg-cyber-dark/50 rounded">
                <div className="text-rose-400 font-bold">{disaster.casualties.trapped}</div>
                <div className="text-cyan-500/60 text-[10px]">被困</div>
              </div>
              <div className="text-center py-1 bg-cyber-dark/50 rounded">
                <div className="text-amber-400 font-bold">{disaster.casualties.injured}</div>
                <div className="text-cyan-500/60 text-[10px]">受伤</div>
              </div>
              <div className="text-center py-1 bg-cyber-dark/50 rounded">
                <div className="text-emerald-400 font-bold">{disaster.casualties.safe}</div>
                <div className="text-cyan-500/60 text-[10px]">安全</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {disaster.requiredSkills.slice(0, 3).map(skill => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                >
                  {SKILL_NAMES[skill]}
                </span>
              ))}
              {disaster.requiredSkills.length > 3 && (
                <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-500/60 border border-cyan-500/20">
                  +{disaster.requiredSkills.length - 3}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-cyber-border/20">
              <div className="text-[10px] text-cyan-500/50">{disaster.reportTime}</div>
              <div className={`text-xs font-bold ${disaster.gap > 6 ? 'text-rose-400' : disaster.gap > 3 ? 'text-amber-400' : 'text-emerald-400'}`}>
                缺口 {disaster.gap} 台
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default DisasterList
