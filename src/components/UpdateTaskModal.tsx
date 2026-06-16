import React, { useState } from 'react'
import type { Task, TaskUpdate } from '../types'

interface UpdateTaskModalProps {
  visible: boolean
  task?: Task
  onClose: () => void
  onConfirm: (taskId: string, data: { content: string; type: TaskUpdate['type']; progress?: number }) => void
}

const UPDATE_TYPES: { value: TaskUpdate['type']; label: string; color: string }[] = [
  { value: 'info', label: '信息', color: 'cyan' },
  { value: 'success', label: '完成', color: 'emerald' },
  { value: 'warning', label: '告警', color: 'amber' },
  { value: 'danger', label: '危险', color: 'rose' },
  { value: 'detection', label: '探测', color: 'purple' }
]

const UpdateTaskModal: React.FC<UpdateTaskModalProps> = ({
  visible,
  task,
  onClose,
  onConfirm
}) => {
  const [content, setContent] = useState('')
  const [type, setType] = useState<TaskUpdate['type']>('info')
  const [progress, setProgress] = useState<number>(0)

  if (!visible || !task) return null

  const handleSubmit = () => {
    if (!content.trim()) {
      alert('请输入进展内容')
      return
    }
    onConfirm(task.id, {
      content: content.trim(),
      type,
      progress: task.progress + progress > 100 ? 100 - task.progress : progress
    })
    setContent('')
    setType('info')
    setProgress(0)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md tech-panel rounded-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="corner-tl" />
        <div className="corner-tr" />
        <div className="corner-bl" />
        <div className="corner-br" />
        <div className="flex items-center justify-between p-5 border-b border-cyber-border/30">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
              <h2 className="text-xl font-bold text-cyan-300 glow-text">任务进展回传</h2>
            </div>
            <div className="text-sm text-cyan-500/70 ml-4">
              任务 {task.id} · 机器人 {task.robotId}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 rounded-lg bg-cyber-dark/50 border border-cyber-border/30">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-cyan-500/60">当前进度</span>
              <span className="text-cyan-300 font-bold">{task.progress}%</span>
            </div>
            <div className="h-2 bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/30">
              <div
                className="h-full bg-cyan-400 rounded-full"
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">进展类型</label>
            <div className="flex flex-wrap gap-2">
              {UPDATE_TYPES.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    type === opt.value
                      ? `bg-${opt.color}-500/30 text-${opt.color}-300 border border-${opt.color}-500/50`
                      : 'bg-cyber-dark/50 text-cyan-500/70 border border-cyber-border/30 hover:border-cyan-500/30'
                  }`}
                  style={
                    type === opt.value
                      ? {
                          backgroundColor: opt.color === 'cyan' ? 'rgba(34, 211, 238, 0.2)' :
                            opt.color === 'emerald' ? 'rgba(52, 211, 153, 0.2)' :
                            opt.color === 'amber' ? 'rgba(251, 191, 36, 0.2)' :
                            opt.color === 'rose' ? 'rgba(251, 113, 133, 0.2)' :
                            'rgba(192, 132, 252, 0.2)',
                          color: opt.color === 'cyan' ? '#a5f3fc' :
                            opt.color === 'emerald' ? '#6ee7b7' :
                            opt.color === 'amber' ? '#fcd34d' :
                            opt.color === 'rose' ? '#fda4af' :
                            '#d8b4fe',
                          borderColor: opt.color === 'cyan' ? 'rgba(34, 211, 238, 0.5)' :
                            opt.color === 'emerald' ? 'rgba(52, 211, 153, 0.5)' :
                            opt.color === 'amber' ? 'rgba(251, 191, 36, 0.5)' :
                            opt.color === 'rose' ? 'rgba(251, 113, 133, 0.5)' :
                            'rgba(192, 132, 252, 0.5)'
                        }
                      : {}
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">进展内容</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="请输入现场进展情况..."
              rows={4}
              className="w-full px-4 py-2.5 rounded-lg bg-cyber-dark/50 border border-cyber-border/30 text-cyan-200 placeholder-cyan-500/40 focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-cyan-400 mb-2">
              进度增量: +{progress}%
            </label>
            <input
              type="range"
              min={0}
              max={100 - task.progress}
              value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="w-full h-2 bg-cyber-dark rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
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
            disabled={task.status === 'completed'}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-cyan-500/30 transition-all"
          >
            提交进展
          </button>
        </div>
      </div>
    </div>
  )
}

export default UpdateTaskModal
