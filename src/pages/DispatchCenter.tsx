import React, { useState, useMemo } from "react";
import Panel from "../components/Panel";
import DisasterList from "../components/DisasterList";
import RobotList from "../components/RobotList";
import TaskProgress from "../components/TaskProgress";
import AssignModal from "../components/AssignModal";
import ReportDisasterModal from "../components/ReportDisasterModal";
import UpdateTaskModal from "../components/UpdateTaskModal";
import FlipCounter from "../components/FlipCounter";
import type { DisasterReport, Robot, Task, TaskUpdate } from "../types";

interface DispatchCenterProps {
  disasters: DisasterReport[];
  robots: Robot[];
  tasks: Task[];
  onAssignTask: (
    disaster: DisasterReport,
    robots: Robot[],
  ) => Task[] | Promise<Task[]>;
  onReportDisaster: (data: Partial<DisasterReport>) => void;
  onUpdateTask: (
    taskId: string,
    data: { content: string; type: TaskUpdate["type"]; progress?: number },
  ) => void;
}

const DispatchCenter: React.FC<DispatchCenterProps> = ({
  disasters,
  robots,
  tasks,
  onAssignTask,
  onReportDisaster,
  onUpdateTask,
}) => {
  const [selectedDisaster, setSelectedDisaster] = useState<DisasterReport>();
  const [assignModal, setAssignModal] = useState(false);
  const [reportModal, setReportModal] = useState(false);
  const [updateTask, setUpdateTask] = useState<Task>();

  const stats = useMemo(() => {
    const activeTasks = tasks.filter((t) => t.status === "in_progress").length;
    const assignedTasks = tasks.filter(
      (t) => t.status === "assigned" || t.status === "pending",
    ).length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const idleRobots = robots.filter((r) => r.status === "idle").length;
    const workingRobots = robots.filter((r) => r.status === "working").length;
    const lowBattery = robots.filter(
      (r) => r.batteryLevel < 30 && r.status !== "charging",
    ).length;
    const criticalDisasters = disasters.filter((d) => d.severity >= 4).length;
    return {
      activeTasks,
      assignedTasks,
      completedTasks,
      idleRobots,
      workingRobots,
      lowBattery,
      criticalDisasters,
    };
  }, [tasks, robots, disasters]);

  const filteredTasks = useMemo(() => {
    if (!selectedDisaster) return tasks;
    return tasks.filter((t) => t.disasterId === selectedDisaster.id);
  }, [selectedDisaster, tasks]);

  const handleUpdateTask = (
    taskId: string,
    data: { content: string; type: TaskUpdate["type"]; progress?: number },
  ) => {
    onUpdateTask(taskId, data);
    setUpdateTask(undefined);
  };

  return (
    <div className="h-full flex flex-col gap-4 p-4 overflow-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-gradient-to-b from-rose-400 via-amber-400 to-cyan-400 rounded-full animate-pulse-slow" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold font-tech glow-text text-cyan-300 tracking-wider">
              应急救援机器人智能调度指挥中心
            </h1>
            <div className="flex items-center gap-4 mt-1 text-xs text-cyan-500/70">
              <span>灾情现场实时调度系统</span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                活跃灾情 {disasters.length} 起
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setReportModal(true)}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-500 text-white font-bold hover:shadow-lg hover:shadow-rose-500/30 transition-all flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            上报灾情
          </button>
          {selectedDisaster && (
            <button
              onClick={() => setAssignModal(true)}
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-rose-500 via-amber-500 to-cyan-500 text-white font-bold hover:shadow-lg hover:shadow-rose-500/30 transition-all flex items-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
              智能调度机器人
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <FlipCounter
          value={stats.criticalDisasters}
          label="重大灾情"
          suffix="起"
          color="#ef4444"
        />
        <FlipCounter
          value={stats.activeTasks}
          label="执行任务"
          suffix="个"
          color="#f59e0b"
        />
        <FlipCounter
          value={stats.assignedTasks}
          label="待执行"
          suffix="个"
          color="#8b5cf6"
        />
        <FlipCounter
          value={stats.completedTasks}
          label="已完成"
          suffix="个"
          color="#10b981"
        />
        <FlipCounter
          value={stats.workingRobots}
          label="作业中"
          suffix="台"
          color="#00d4ff"
        />
        <FlipCounter
          value={stats.idleRobots}
          label="待命"
          suffix="台"
          color="#22d3ee"
        />
        <FlipCounter
          value={stats.lowBattery}
          label="低电量警报"
          suffix="台"
          color="#f97316"
        />
      </div>

      <div
        className="grid grid-cols-1 lg:grid-cols-3 gap-4 flex-1"
        style={{ minHeight: "calc(100vh - 320px)" }}
      >
        <Panel
          title="灾情上报列表"
          subtitle={`${disasters.length} 起待处理`}
          className="h-full"
        >
          <DisasterList
            data={disasters}
            selectedId={selectedDisaster?.id}
            onSelect={(d) =>
              setSelectedDisaster((prev) => (prev?.id === d.id ? undefined : d))
            }
          />
        </Panel>

        <Panel
          title={
            selectedDisaster
              ? `匹配推荐 - ${selectedDisaster.location.address}`
              : "机器人实时状态"
          }
          subtitle={
            selectedDisaster
              ? `缺口 ${selectedDisaster.gap} 台 · 点击机器人调度`
              : `${robots.length} 台在册管理`
          }
          headerExtra={
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-cyan-500/60">待命</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-cyan-500/60">作业</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-cyan-500/60">充电</span>
              </span>
            </div>
          }
          className="h-full"
        >
          <RobotList
            data={robots}
            requiredSkills={selectedDisaster?.requiredSkills}
          />
        </Panel>

        <Panel
          title="任务进展实时回传"
          subtitle={
            selectedDisaster
              ? `该灾情下 ${filteredTasks.length} 项任务`
              : `共 ${tasks.length} 项任务`
          }
          className="h-full"
        >
          <TaskProgress
            tasks={filteredTasks}
            onUpdateTask={(task) => setUpdateTask(task)}
          />
        </Panel>
      </div>

      <AssignModal
        visible={assignModal}
        onClose={() => setAssignModal(false)}
        disaster={selectedDisaster}
        robots={robots}
        onConfirm={onAssignTask}
      />

      <ReportDisasterModal
        visible={reportModal}
        onClose={() => setReportModal(false)}
        onConfirm={onReportDisaster}
      />

      <UpdateTaskModal
        visible={!!updateTask}
        task={updateTask}
        onClose={() => setUpdateTask(undefined)}
        onConfirm={handleUpdateTask}
      />
    </div>
  );
};

export default DispatchCenter;
