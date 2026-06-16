import React, { useState, useEffect, useMemo } from 'react'
import Panel from '../components/Panel'
import FlipCounter from '../components/FlipCounter'
import ProgressBar from '../components/ProgressBar'
import SceneBarChart from '../components/SceneBarChart'
import DomainPieChart from '../components/DomainPieChart'
import OperationLineChart from '../components/OperationLineChart'
import BaseRanking from '../components/BaseRanking'
import DetailModal from '../components/DetailModal'
import type { TrainingSpace, SceneApplication, DomainDeployment, OperationData, TrainingBase, TimeRange } from '../types'

interface DashboardProps {
  trainingSpaces: TrainingSpace[]
  sceneApplications: SceneApplication[]
  domainDeployments: DomainDeployment[]
  operationData: OperationData[]
  trainingBases: TrainingBase[]
  overallProgress: { target: number; deployed: number; percentage: number }
  timeRange: TimeRange
  onTimeRangeChange: (range: TimeRange) => void
}

const KEY_METRICS = ['training', 'scenes', 'domains', 'operations', 'bases'] as const
type KeyMetric = typeof KEY_METRICS[number]

const Dashboard: React.FC<DashboardProps> = ({
  trainingSpaces,
  sceneApplications,
  domainDeployments,
  operationData,
  trainingBases,
  overallProgress,
  timeRange,
  onTimeRangeChange
}) => {
  const [detailModal, setDetailModal] = useState<{
    visible: boolean
    type: 'scene' | 'base' | 'domain'
    content: any
  }>({ visible: false, type: 'scene', content: null })
  const [highlightBase, setHighlightBase] = useState<number>()
  const [carouselIndex, setCarouselIndex] = useState(0)

  const totalSpaces = trainingSpaces.length
  const avgUtilization = useMemo(
    () => (trainingSpaces.reduce((sum, s) => sum + s.averageUtilization, 0) / trainingSpaces.length).toFixed(1),
    [trainingSpaces]
  )
  const totalRobotDeployed = domainDeployments.reduce((sum, d) => sum + d.count, 0)
  const totalHours = operationData.reduce((sum, d) => sum + d.totalHours, 0)
  const avgSuccessRate = (operationData.reduce((sum, d) => sum + d.successRate, 0) / operationData.length).toFixed(1)
  const totalBases = trainingBases.length
  const totalBaseRobots = trainingBases.reduce((sum, b) => sum + b.robotCount, 0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCarouselIndex(prev => (prev + 1) % KEY_METRICS.length)
      setHighlightBase(prev => (prev === undefined ? 0 : (prev + 1) % trainingBases.length))
    }, 5000)
    return () => clearInterval(timer)
  }, [trainingBases.length])

  useEffect(() => {
    if (highlightBase !== undefined) {
      const timer = setTimeout(() => setHighlightBase(undefined), 4500)
      return () => clearTimeout(timer)
    }
  }, [highlightBase])

  const handleSceneClick = (scene: SceneApplication) => {
    setDetailModal({ visible: true, type: 'scene', content: scene })
  }
  const handleDomainClick = (domain: DomainDeployment) => {
    setDetailModal({ visible: true, type: 'domain', content: domain })
  }
  const handleBaseClick = (base: TrainingBase) => {
    setDetailModal({ visible: true, type: 'base', content: base })
  }

  return (
    <div className="h-full flex flex-col gap-4 p-4 overflow-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-gradient-to-b from-cyan-400 via-cyan-300 to-emerald-400 rounded-full animate-pulse-slow" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-tech glow-text text-cyan-300 tracking-wider">
              人形机器人万台级规模化落地指挥大屏
            </h1>
            <div className="flex items-center gap-4 mt-1 text-xs text-cyan-500/70">
              <span>系统时间: {new Date().toLocaleString('zh-CN')}</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                数据实时同步
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 p-1 rounded-lg bg-cyber-dark/60 border border-cyber-border/50">
          {([
            { type: 'week' as const, label: '近一周' },
            { type: 'month' as const, label: '近一月' }
          ]).map(range => (
            <button
              key={range.type}
              onClick={() => onTimeRangeChange(range)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                timeRange.type === range.type
                  ? 'bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 text-cyan-300 shadow-lg shadow-cyan-500/20 border border-cyan-500/40'
                  : 'text-cyan-500/70 hover:text-cyan-300 hover:bg-cyan-500/10'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <div style={{ order: KEY_METRICS[carouselIndex] === 'training' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={totalSpaces} label="实训空间" suffix="个" color="#00d4ff" />
        </div>
        <div style={{ order: KEY_METRICS[carouselIndex] === 'training' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={parseFloat(avgUtilization)} label="平均利用率" suffix="%" decimals={1} color="#10b981" />
        </div>
        <div style={{ order: KEY_METRICS[carouselIndex] === 'domains' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={totalRobotDeployed} label="常态部署" suffix="台" color="#f59e0b" />
        </div>
        <div style={{ order: KEY_METRICS[carouselIndex] === 'operations' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={totalHours} label="累计作业" suffix="h" color="#ec4899" />
        </div>
        <div style={{ order: KEY_METRICS[carouselIndex] === 'operations' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={parseFloat(avgSuccessRate)} label="平均成功率" suffix="%" decimals={1} color="#8b5cf6" />
        </div>
        <div style={{ order: KEY_METRICS[carouselIndex] === 'bases' ? -1 : 0 }} className="transition-all duration-500">
          <FlipCounter value={totalBases} label="实训基地" suffix="个" color="#3b82f6" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" style={{ minHeight: 'calc(100vh - 320px)' }}>
        <Panel
          title="万台级规模落地进度"
          subtitle="总目标 10,000 台"
          className="lg:col-span-3"
        >
          <ProgressBar
            percentage={overallProgress.percentage}
            current={overallProgress.deployed}
            target={overallProgress.target}
            label="万台级规模化落地总进度"
          />
        </Panel>

        <Panel
          title="九大场景应用验证进度"
          subtitle="点击场景查看明细"
          className="lg:col-span-2 h-80"
        >
          <SceneBarChart data={sceneApplications} onSceneClick={handleSceneClick} />
        </Panel>

        <Panel
          title="三大领域常态部署"
          subtitle="点击领域查看详情"
          className="h-80"
        >
          <DomainPieChart data={domainDeployments} onDomainClick={handleDomainClick} />
        </Panel>

        <Panel
          title="真机作业数据累计趋势"
          subtitle={`${timeRange.type === 'week' ? '近7天' : '近30天'}数据`}
          className="lg:col-span-2 h-80"
        >
          <OperationLineChart data={operationData} />
        </Panel>

        <Panel
          title="各地实训基地落地排行"
          subtitle={`TOP ${trainingBases.length} · 累计 ${totalBaseRobots.toLocaleString()} 台`}
          className="h-80"
        >
          <BaseRanking
            data={trainingBases}
            onBaseClick={handleBaseClick}
            highlightIndex={highlightBase}
          />
        </Panel>
      </div>

      <DetailModal
        visible={detailModal.visible}
        onClose={() => setDetailModal(s => ({ ...s, visible: false }))}
        data={detailModal.visible ? { type: detailModal.type, content: detailModal.content } : undefined}
      />
    </div>
  )
}

export default Dashboard
