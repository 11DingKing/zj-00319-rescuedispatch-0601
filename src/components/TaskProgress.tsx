import React from 'react'
import type { Task, TaskUpdate } from '../types'
import { SKILL_NAMES } from '../data/mockData'

interface TaskProgressProps {
  tasks: Task[]
  onUpdateTask?: (task: Task) => void
}

const TaskProgress: React.FC<TaskProgressProps> = ({ tasks, onUpdateTask }) => {
  const sortedTasks = [...tasks].sort((a, b) => {
    const statusOrder = { in_progress: 0, assigned: 1, pending: 2, completed: 3, cancelled: 4 }
    return statusOrder[a.status] - statusOrder[b.status]
  })

  const getStatusConfig = (status: Task['status']) => {
    const configs: Record<Task['status'], { label: string; bg: string; text: string; bar: string }> = {
      pending: { label: '待派遣', bg: 'bg-slate-500/15', text: 'text-slate-400', bar: 'bg-slate-400' },
      assigned: { label: '已派遣', bg: 'bg-amber-500/15', text: 'text-amber-400', bar: 'bg-amber-400' },
      in_progress: { label: '进行中', bg: 'bg-cyan-500/15', text: 'text-cyan-400', bar: 'bg-cyan-400' },
      completed: { label: '已完成', bg: 'bg-emerald-500/15', text: 'text-emerald-400', bar: 'bg-emerald-400' },
      cancelled: { label: '已取消', bg: 'bg-rose-500/15', text: 'text-rose-400', bar: 'bg-rose-400' }
    }
    return configs[status]
  }

  const updateTypeColors: Record<string, string> = {
    info: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
    detection: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  }

  return (
    <div className="h-full flex flex-col gap-3 overflow-y-auto pr-1">
      {sortedTasks.map(task => {
        const statusConf = getStatusConfig(task.status)
        const latestUpdate = task.updates[task.updates.length - 1]
        const canUpdate = task.status !== 'completed' && task.status !== 'cancelled'

        return (
          <div
            key={task.id}
            className="relative rounded-xl p-3 bg-cyber-dark/50 border border-cyber-border/40 hover:border-cyan-500/30 transition-all"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-cyan-200">{task.id}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {SKILL_NAMES[task.type]}
                  </span>
                </div>
                <div className="text-[10px] text-cyan-500/50 mt-0.5">
                  {task.assignedAt} · 机器人 {task.robotId}
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusConf.bg} ${statusConf.text} flex-shrink-0`}>
                {statusConf.label}
              </span>
            </div>
            <div className="mb-2">
              <div className="flex items-center justify-between text-[10px] mb-1">
                <span className="text-cyan-500/60">任务进度</span>
                <span className={`font-bold ${statusConf.text}`}>{task.progress}%</span>
              </div>
              <div className="h-2 bg-cyber-dark rounded-full overflow-hidden border border-cyber-border/30">
                <div
                  className={`h-full rounded-full relative overflow-hidden ${statusConf.bar}`}
                  style={{ width: `${task.progress}%` }}
                >
                  {task.status === 'in_progress' && (
                    <div className="absolute inset-0 animate-pulse-slow bg-white/20" />
                  )}
                </div>
              </div>
            </div>
            {latestUpdate && (
              <div className="p-2 rounded-lg border bg-black/20">
                <div className={`inline-block px-1.5 py-0.5 rounded text-[9px] border mb-1 ${updateTypeColors[latestUpdate.type]}`}>
                  {latestUpdate.type === 'detection' ? '探测' : latestUpdate.type === 'success' ? '完成' : latestUpdate.type === 'warning' ? '告警' : latestUpdate.type === 'danger' ? '危险' : '信息'}
                </div>
                <div className="text-xs text-cyan-100/80 leading-relaxed">{latestUpdate.content}</div>
                <div className="text-[9px] text-cyan-500/40 mt-1">{latestUpdate.time}</div>
              </div>
            )}
            <div className="mt-2 pt-2 border-t border-cyber-border/20 flex items-center justify-between">
              <span className="text-[10px] text-cyan-500/50">
                共 {task.updates.length} 条进展
              </span>
              {canUpdate && onUpdateTask && (
                <button
                  onClick={() => onUpdateTask(task)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  回传进展
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default TaskProgress
