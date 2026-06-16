import React, { useState, useEffect, useCallback } from "react";
import Dashboard from "./pages/Dashboard";
import DispatchCenter from "./pages/DispatchCenter";
import type {
  Robot,
  DisasterReport,
  Task,
  TimeRange,
  TaskUpdate,
} from "./types";
import { robotApi, disasterApi, taskApi } from "./services/api";
import {
  generateTrainingSpaces,
  generateSceneApplications,
  generateDomainDeployments,
  generateOperationData,
  generateTrainingBases,
  getOverallProgress,
} from "./data/mockData";
import dayjs from "dayjs";

type AppPage = "dashboard" | "dispatch";

const POLL_INTERVAL = 5000;

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<AppPage>("dashboard");
  const [timeRange, setTimeRange] = useState<TimeRange>({
    type: "week",
    label: "近一周",
  });

  const [robots, setRobots] = useState<Robot[]>([]);
  const [disasters, setDisasters] = useState<DisasterReport[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [trainingSpaces] = useState(generateTrainingSpaces());
  const [sceneApplications] = useState(generateSceneApplications());
  const [domainDeployments] = useState(generateDomainDeployments());
  const [operationDataWeek] = useState(generateOperationData("week"));
  const [operationDataMonth] = useState(generateOperationData("month"));
  const [trainingBases] = useState(generateTrainingBases());
  const [overallProgress] = useState(getOverallProgress());

  const fetchAllData = useCallback(async () => {
    try {
      const [robotsData, disastersData, tasksData] = await Promise.all([
        robotApi.list(),
        disasterApi.list(),
        taskApi.list(),
      ]);
      setRobots(robotsData);
      setDisasters(disastersData);
      setTasks(tasksData);
    } catch (err) {
      console.error("获取数据失败:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetchAllData();
    }, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [fetchAllData]);

  const operationData =
    timeRange.type === "week" ? operationDataWeek : operationDataMonth;

  const handleReportDisaster = useCallback(
    async (data: Partial<DisasterReport>) => {
      try {
        await disasterApi.create(data);
        await fetchAllData();
      } catch (err: any) {
        console.error("上报灾情失败:", err.message);
        alert(`上报灾情失败: ${err.message}`);
      }
    },
    [fetchAllData],
  );

  const handleAssignTask = useCallback(
    async (
      disaster: DisasterReport,
      selectedRobots: Robot[],
    ): Promise<Task[]> => {
      const newTasks: Task[] = [];

      for (const robot of selectedRobots) {
        const matchedSkill =
          robot.skills.find((s) => disaster.requiredSkills.includes(s)) ||
          robot.skills[0];
        try {
          const task = await taskApi.create({
            disasterId: disaster.id,
            robotId: robot.id,
            type: matchedSkill,
          });
          newTasks.push(task);
        } catch (err: any) {
          console.error(`派遣机器人 ${robot.name} 失败:`, err.message);
          alert(`机器人 ${robot.name} 派遣失败: ${err.message}`);
        }
      }

      await fetchAllData();

      setTimeout(async () => {
        for (const task of newTasks) {
          try {
            await taskApi.update(task.id, {
              status: "in_progress",
              progress: 10,
            });
            await taskApi.addUpdate(task.id, {
              content: "已到达现场，开始执行任务",
              type: "success",
              progress: 10,
            });
          } catch (err) {
            console.error("更新任务状态失败:", err);
          }
        }
        fetchAllData();
      }, 3000);

      return newTasks;
    },
    [fetchAllData],
  );

  const handleUpdateTask = useCallback(
    async (
      taskId: string,
      data: { content: string; type: TaskUpdate["type"]; progress?: number },
    ) => {
      try {
        await taskApi.addUpdate(taskId, data);
        await fetchAllData();
      } catch (err: any) {
        console.error("回传任务进展失败:", err.message);
        alert(`回传进展失败: ${err.message}`);
      }
    },
    [fetchAllData],
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-dark">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
          <div className="text-cyan-300 font-tech text-lg">系统加载中...</div>
          <div className="text-cyan-500/60 text-sm mt-2">正在连接后端服务</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-400/3 rounded-full blur-3xl" />
      </div>

      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-cyber-dark/80 border-b border-cyber-border/50">
        <div className="max-w-[1920px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                />
              </svg>
            </div>
            <div>
              <div className="text-lg font-bold font-tech text-cyan-300 glow-text">
                RESCUE ROBO DISPATCH
              </div>
              <div className="text-[10px] text-cyan-500/60">
                人形机器人智能救援调度系统 v2.0
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-cyber-panel/60 border border-cyber-border/40">
            {[
              {
                key: "dashboard" as const,
                label: "数据指挥大屏",
                icon: (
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
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                ),
              },
              {
                key: "dispatch" as const,
                label: "救援调度中心",
                icon: (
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
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                ),
              },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setCurrentPage(item.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all duration-300 ${
                  currentPage === item.key
                    ? "bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 text-cyan-300 shadow-lg shadow-cyan-500/20 border border-cyan-500/40"
                    : "text-cyan-500/70 hover:text-cyan-300 hover:bg-cyan-500/10"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">
                数据实时同步
              </span>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
              指
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-[1920px] mx-auto">
        {currentPage === "dashboard" && (
          <Dashboard
            trainingSpaces={trainingSpaces}
            sceneApplications={sceneApplications}
            domainDeployments={domainDeployments}
            operationData={operationData}
            trainingBases={trainingBases}
            overallProgress={overallProgress}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
          />
        )}
        {currentPage === "dispatch" && (
          <DispatchCenter
            disasters={disasters}
            robots={robots}
            tasks={tasks}
            onAssignTask={handleAssignTask}
            onReportDisaster={handleReportDisaster}
            onUpdateTask={handleUpdateTask}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-cyber-border/30 py-4 mt-4">
        <div className="max-w-[1920px] mx-auto px-4 flex items-center justify-between text-xs text-cyan-500/50">
          <span>
            © 2026 国家人形机器人应急救援调度平台 · Powered by Rescue Robo Tech
          </span>
          <div className="flex items-center gap-4">
            <span>数据安全等级: 绝密</span>
            <span>系统版本: v2.0.1</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
