import React, { useState } from 'react'
import type { DisasterType, DisasterReport } from '../types'
import { DISASTER_NAMES } from '../data/mockData'

interface ReportDisasterModalProps {
  visible: boolean
  onClose: () => void
  onConfirm: (data: Partial<DisasterReport>) => void
}

const DISASTER_TYPE_OPTIONS: { value: DisasterType; label: string }[] = [
  { value: 'earthquake', label: '地震' },
  { value: 'fire', label: '火灾' },
  { value: 'flood', label: '洪涝' },
  { value: 'typhoon', label: '台风' },
  { value: 'landslide', label: '山体滑坡' },
  { value: 'chemical_leak', label: '化学品泄漏' },
  { value: 'building_collapse', label: '建筑坍塌' }
]

const ReportDisasterModal: React.FC<ReportDisasterModalProps> = ({
  visible,
  onClose,
  onConfirm
}) => {
  const [type, setType] = useState<DisasterType>('earthquake')
  const [address, setAddress] = useState('')
  const [severity, setSeverity] = useState<number>(3)
  const [trapped, setTrapped] = useState(0)
  const [injured, setInjured] = useState(0)
  const [gap, setGap] = useState(5)

  if (!visible) return null

  const handleSubmit = () => {
    if (!address.trim()) {
      alert('请输入灾情地点')
      return
    }
    onConfirm({
      type,
      location: {
        lat: 30 + Math.random() * 15,
        lng: 105 + Math.random() * 20,
        address: address.trim(),
        region: address.trim()
      },
      severity: severity as 1 | 2 | 3 | 4 | 5,
      casualties: {
        trapped,
        injured,
        safe: 0
      },
      gap
    })
    setAddress('')
    setSeverity(3)
    setTrapped(0)
    setInjured(0)
    setGap(5)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg tech-panel rounded-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="corner-tl" />
        <div className="corner-tr" />
        <div className="corner-bl" />
        <div className="corner-br" />
        <div className="flex items-center justify-between p-5 border-b border-cyber-border/30">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1 h-6 bg-gradient-to-b from-rose-400 to-rose-600 rounded-full" />
              <h2 className="text-xl font-bold text-cyan-300 glow-text">灾情上报</h2>
            </div>
            <div className="text-sm text-cyan-500/70 ml-4">
              请填写灾情基本信息，系统将自动匹配所需救援技能
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
          <div>
            <label className="block text-sm text-cyan-400 mb-2">灾情类型</label>
            <div className="grid grid-cols-3 gap-2">
              {DISASTER_TYPE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    type === opt.value
                      ? 'bg-rose-500/30 text-rose-300 border border-rose-500/50'
                      : 'bg-cyber-dark/50 text-cyan-500/70 border border-cyber-border/30 hover:border-cyan-500/30'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">灾情地点</label>
            <input
              type="text"
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="请输入详细地址，如：四川省成都市武侯区..."
              className="w-full px-4 py-2.5 rounded-lg bg-cyber-dark/50 border border-cyber-border/30 text-cyan-200 placeholder-cyan-500/40 focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">
              严重等级: <span className="text-amber-400 font-bold">{'★'.repeat(severity)}</span>
              <span className="text-cyan-500/30">{'★'.repeat(5 - severity)}</span>
              <span className="text-cyan-500/60 ml-2">
                {['一般', '轻微', '较大', '重大', '特别重大'][severity - 1]}
              </span>
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={severity}
              onChange={e => setSeverity(Number(e.target.value))}
              className="w-full h-2 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-cyan-400 mb-2">被困人数</label>
              <input
                type="number"
                min={0}
                value={trapped}
                onChange={e => setTrapped(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg bg-cyber-dark/50 border border-cyber-border/30 text-cyan-200 focus:outline-none focus:border-rose-500/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm text-cyan-400 mb-2">受伤人数</label>
              <input
                type="number"
                min={0}
                value={injured}
                onChange={e => setInjured(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg bg-cyber-dark/50 border border-cyber-border/30 text-cyan-200 focus:outline-none focus:border-amber-500/50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">预计缺口机器人: {gap} 台</label>
            <input
              type="range"
              min={1}
              max={20}
              value={gap}
              onChange={e => setGap(Number(e.target.value))}
              className="w-full h-2 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
            <div className="text-xs text-cyan-400 mb-1">系统将自动匹配以下救援技能：</div>
            <div className="flex flex-wrap gap-1">
              {(() => {
                const base = ['search_rescue', 'detection']
                let skills = base
                switch (type) {
                  case 'earthquake':
                  case 'building_collapse':
                    skills = [...base, 'obstacle_breaking', 'medical_aid', 'transport']
                    break
                  case 'fire':
                    skills = [...base, 'obstacle_breaking', 'communication']
                    break
                  case 'flood':
                  case 'typhoon':
                    skills = [...base, 'transport', 'medical_aid']
                    break
                  case 'landslide':
                    skills = [...base, 'obstacle_breaking', 'transport']
                    break
                  case 'chemical_leak':
                    skills = ['detection', 'communication', 'transport', 'medical_aid']
                    break
                }
                const SKILL_NAMES: Record<string, string> = {
                  search_rescue: '生命搜救',
                  obstacle_breaking: '破障救援',
                  transport: '物资运输',
                  medical_aid: '医疗辅助',
                  detection: '环境检测',
                  communication: '通信中继'
                }
                return skills.map(s => (
                  <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {SKILL_NAMES[s]}
                  </span>
                ))
              })()}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-cyber-border/30 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cyber-dark/50 text-cyan-400 border border-cyber-border/30 hover:border-cyan-500/30 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-rose-500 to-amber-500 text-white font-semibold hover:shadow-lg hover:shadow-rose-500/30 transition-all"
          >
            提交上报
          </button>
        </div>
      </div>
    </div>
  )
}

export default ReportDisasterModal
