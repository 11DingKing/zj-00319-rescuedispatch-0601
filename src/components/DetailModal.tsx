import React from 'react'
import Panel from './Panel'
import type { SceneApplication, TrainingBase, DomainDeployment } from '../types'
import { SKILL_NAMES } from '../data/mockData'

interface DetailModalProps {
  visible: boolean
  onClose: () => void
  data?: {
    type: 'scene' | 'base' | 'domain'
    content: SceneApplication | TrainingBase | DomainDeployment
  }
}

const DetailModal: React.FC<DetailModalProps> = ({ visible, onClose, data }) => {
  if (!visible || !data) return null

  const renderContent = () => {
    if (data.type === 'scene' && 'category' in data.content) {
      const scene = data.content as SceneApplication
      const categories: Record<string, string> = {
        manufacturing: '生产制造',
        inspection: '检测分析',
        healthcare: '医疗康养',
        logistics: '仓储物流',
        security: '安防巡逻',
        agriculture: '农业生产',
        rescue: '应急救援',
        education: '教育培训',
        service: '商业服务'
      }
      const status = scene.progress >= 90 ? '即将完成' : scene.progress >= 70 ? '快速推进' : scene.progress >= 50 ? '稳定进展' : '起步阶段'
      const statusColor = scene.progress >= 90 ? 'text-emerald-400' : scene.progress >= 70 ? 'text-cyan-400' : scene.progress >= 50 ? 'text-amber-400' : 'text-rose-400'

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: '场景分类', value: categories[scene.category] || scene.category },
              { label: '当前状态', value: status, color: statusColor },
              { label: '部署台数', value: `${scene.robotCount} 台` },
              { label: '测试用例', value: `${scene.testCases} 项` },
            ].map((item, i) => (
              <div key={i} className="bg-cyber-dark/50 rounded-lg p-3 border border-cyber-border/30">
                <div className="text-xs text-cyan-500/70 mb-1">{item.label}</div>
                <div className={`text-lg font-bold ${item.color || 'text-cyan-300'}`}>{item.value}</div>
              </div>
            ))}
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-cyan-400/80">验证进度</span>
              <span className="text-sm font-bold text-cyan-300">{scene.progress}%</span>
            </div>
            <div className="h-4 bg-cyber-dark rounded-full border border-cyber-border overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full relative"
                style={{ width: `${scene.progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-semibold text-cyan-400 mb-2">关键指标</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-1 border-b border-cyber-border/30">
                  <span className="text-cyan-500/70">成功率</span>
                  <span className="text-emerald-400 font-semibold">{scene.successRate}%</span>
                </div>
                <div className="flex justify-between py-1 border-b border-cyber-border/30">
                  <span className="text-cyan-500/70">单台机器人日作业时长</span>
                  <span className="text-cyan-300 font-semibold">{(scene.robotCount > 0 ? (8 * scene.successRate / 100).toFixed(1) : '0')} 小时</span>
                </div>
                <div className="flex justify-between py-1 border-b border-cyber-border/30">
                  <span className="text-cyan-500/70">典型场景数</span>
                  <span className="text-cyan-300 font-semibold">{Math.floor(scene.testCases / 20)} 个</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-cyan-500/70">覆盖城市</span>
                  <span className="text-cyan-300 font-semibold">{Math.floor(scene.robotCount / 5) + 5} 座</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-cyan-400 mb-2">涉及技能</h4>
              <div className="flex flex-wrap gap-2">
                {Object.values(SKILL_NAMES).slice(0, 4).map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs border border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <h4 className="text-sm font-semibold text-cyan-400 mb-2 mt-4">参与单位</h4>
              <div className="space-y-1 text-xs text-cyan-500/80">
                <div>• 国家应急管理部机器人研究中心</div>
                <div>• 清华大学人形机器人实验室</div>
                <div>• 中科院自动化研究所</div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (data.type === 'base' && 'province' in data.content) {
      const base = data.content as TrainingBase
      const utilization = ((base.robotCount / base.capacity) * 100).toFixed(1)

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: '所在省份', value: base.province },
              { label: '所在城市', value: base.city },
              { label: '落地日期', value: base.openDate },
              { label: '运营状态', value: base.opened ? '正常运营' : '筹备中', color: base.opened ? 'text-emerald-400' : 'text-amber-400' },
            ].map((item, i) => (
              <div key={i} className="bg-cyber-dark/50 rounded-lg p-3 border border-cyber-border/30">
                <div className="text-xs text-cyan-500/70 mb-1">{item.label}</div>
                <div className={`text-sm font-bold ${item.color || 'text-cyan-300'}`}>{item.value}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-950/20 rounded-xl p-4 border border-cyan-500/30">
              <div className="text-3xl font-bold font-tech glow-text text-cyan-300 text-center">{base.robotCount}</div>
              <div className="text-xs text-cyan-400/70 text-center mt-1">落地台数</div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-950/20 rounded-xl p-4 border border-emerald-500/30">
              <div className="text-3xl font-bold font-tech text-emerald-400 text-center">{base.capacity}</div>
              <div className="text-xs text-emerald-400/70 text-center mt-1">最大容量</div>
            </div>
            <div className="bg-gradient-to-br from-amber-500/20 to-amber-950/20 rounded-xl p-4 border border-amber-500/30">
              <div className="text-3xl font-bold font-tech text-amber-400 text-center">{utilization}%</div>
              <div className="text-xs text-amber-400/70 text-center mt-1">空间利用率</div>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-cyan-400 mb-2">培训能力</h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-cyber-dark/50 rounded-lg p-3 border border-cyber-border/30">
                <div className="text-xs text-cyan-500/70 mb-1">年培训人次</div>
                <div className="text-lg font-bold text-cyan-300">{base.capacity * 12} 人</div>
              </div>
              <div className="bg-cyber-dark/50 rounded-lg p-3 border border-cyber-border/30">
                <div className="text-xs text-cyan-500/70 mb-1">实训课程数</div>
                <div className="text-lg font-bold text-cyan-300">{Math.floor(base.capacity / 10) + 8} 门</div>
              </div>
            </div>
          </div>
        </div>
      )
    }

    if (data.type === 'domain' && 'domain' in data.content) {
      const domain = data.content as DomainDeployment
      const domainDescs: Record<string, string> = {
        industrial: '工业领域涵盖汽车制造、3C电子、钢铁冶金、化工生产等场景，机器人主要执行装配、焊接、搬运、检测等重复性高、危险性大的作业任务。',
        service: '服务领域包括商业接待、餐饮配送、酒店服务、导览讲解、物流分拣等场景，强调人机交互能力和环境适应性。',
        special: '特种领域聚焦应急救援、军事应用、核工业、深海探测、太空作业等极端环境下的专业任务，对稳定性和可靠性要求极高。'
      }

      return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-950/20 rounded-xl p-4 border border-cyan-500/30">
              <div className="text-xs text-cyan-400/70 mb-1">部署总量</div>
              <div className="text-3xl font-bold font-tech glow-text text-cyan-300">{domain.count.toLocaleString()}</div>
              <div className="text-xs text-cyan-500/60 mt-1">台</div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-950/20 rounded-xl p-4 border border-emerald-500/30">
              <div className="text-xs text-emerald-400/70 mb-1">同比增长</div>
              <div className="text-3xl font-bold font-tech text-emerald-400">+{domain.growth}%</div>
              <div className="text-xs text-emerald-500/60 mt-1">较上年度</div>
            </div>
            <div className="bg-gradient-to-br from-amber-500/20 to-amber-950/20 rounded-xl p-4 border border-amber-500/30">
              <div className="text-xs text-amber-400/70 mb-1">全年预计新增</div>
              <div className="text-3xl font-bold font-tech text-amber-400">{Math.floor(domain.count * domain.growth / 100).toLocaleString()}</div>
              <div className="text-xs text-amber-500/60 mt-1">台</div>
            </div>
          </div>
          <div className="bg-cyber-dark/50 rounded-xl p-4 border border-cyber-border/30">
            <h4 className="text-sm font-semibold text-cyan-400 mb-2">领域概述</h4>
            <p className="text-sm text-cyan-100/80 leading-relaxed">{domainDescs[domain.domain]}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-cyan-400 mb-2">细分场景分布</h4>
            <div className="space-y-2">
              {['核心场景', '拓展场景', '新兴场景'].map((label, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-cyan-500/80">{label}</span>
                    <span className="text-cyan-300 font-semibold">{[65, 25, 10][i]}%</span>
                  </div>
                  <div className="h-2 bg-cyber-dark rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        i === 0 ? 'bg-cyan-400' : i === 1 ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${[65, 25, 10][i]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    }

    return null
  }

  const titleMap: Record<string, string> = {
    scene: '场景应用明细',
    base: '实训基地详情',
    domain: '领域部署详情'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-4xl max-h-[80vh] tech-panel rounded-2xl flex flex-col overflow-hidden animate-glow"
        onClick={e => e.stopPropagation()}
      >
        <div className="corner-tl" />
        <div className="corner-tr" />
        <div className="corner-bl" />
        <div className="corner-br" />
        <div className="flex items-center justify-between p-5 border-b border-cyber-border/30">
          <div className="flex items-center gap-3">
            <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
            <h2 className="text-xl font-bold text-cyan-300 glow-text">
              {titleMap[data.type]}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}

export default DetailModal
