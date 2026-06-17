import React, { useState } from "react";
import type { DisasterReport, Robot, Task } from "../types";
import { DISASTER_NAMES, SKILL_NAMES } from "../data/mockData";
import RobotList from "./RobotList";

interface AssignModalProps {
  visible: boolean;
  onClose: () => void;
  disaster?: DisasterReport;
  robots: Robot[];
  onConfirm: (
    disaster: DisasterReport,
    robots: Robot[],
  ) => Task[] | Promise<Task[]>;
}

const AssignModal: React.FC<AssignModalProps> = ({
  visible,
  onClose,
  disaster,
  robots,
  onConfirm,
}) => {
  const [selectedRobots, setSelectedRobots] = useState<Robot[]>([]);

  if (!visible || !disaster) return null;

  const handleToggleRobot = (robot: Robot) => {
    setSelectedRobots((prev) => {
      const exists = prev.find((r) => r.id === robot.id);
      if (exists) {
        return prev.filter((r) => r.id !== robot.id);
      }
      if (robot.currentTaskId) {
        alert(`机器人 ${robot.name} 正在执行任务，无法同时派往两个现场！`);
        return prev;
      }
      return [...prev, robot];
    });
  };

  const handleConfirm = () => {
    if (selectedRobots.length === 0) {
      alert("请至少选择一台机器人");
      return;
    }

    const occupiedRobots = selectedRobots.filter((r) => r.currentTaskId);
    if (occupiedRobots.length > 0) {
      const names = occupiedRobots.map((r) => r.name).join("、");
      alert(
        `以下机器人已被占用，无法同时派往两个现场：\n${names}\n\n请取消选择后重新派遣。`,
      );
      return;
    }

    onConfirm(disaster, selectedRobots);
    setSelectedRobots([]);
    onClose();
  };

  const handleClose = () => {
    setSelectedRobots([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-6xl h-[85vh] tech-panel rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="corner-tl" />
        <div className="corner-tr" />
        <div className="corner-bl" />
        <div className="corner-br" />
        <div className="flex items-center justify-between p-5 border-b border-cyber-border/30">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
              <h2 className="text-xl font-bold text-cyan-300 glow-text">
                机器人任务派遣
              </h2>
            </div>
            <div className="flex items-center gap-4 ml-4 text-sm">
              <span className="text-rose-400 font-semibold">
                {DISASTER_NAMES[disaster.type]}
              </span>
              <span className="text-cyan-500/70">
                {disaster.location.address}
              </span>
              <span className="text-cyan-500/50">缺口 {disaster.gap} 台</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm">
              <span className="text-cyan-500/70">已选: </span>
              <span className="text-cyan-300 font-bold text-lg">
                {selectedRobots.length}
              </span>
              <span className="text-cyan-500/70"> 台</span>
            </div>
            <button
              onClick={handleConfirm}
              disabled={selectedRobots.length === 0}
              className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-cyan-500/30 transition-all"
            >
              确认派遣
            </button>
            <button
              onClick={handleClose}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 p-5 overflow-hidden">
          <div className="md:col-span-1 bg-cyber-dark/40 rounded-xl p-4 border border-cyber-border/30 flex flex-col min-h-0">
            <h3 className="text-sm font-semibold text-cyan-400 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              灾情详情
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-black/30 border border-cyber-border/20">
                  <div className="text-[10px] text-cyan-500/60 mb-1">
                    严重等级
                  </div>
                  <div className="text-lg font-bold text-amber-400">
                    {"★".repeat(disaster.severity)}
                    <span className="text-cyan-500/30">
                      {"★".repeat(5 - disaster.severity)}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-black/30 border border-cyber-border/20">
                  <div className="text-[10px] text-cyan-500/60 mb-1">
                    上报时间
                  </div>
                  <div className="text-sm font-bold text-cyan-300">
                    {disaster.reportTime.slice(11)}
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-cyber-border/20">
                <div className="text-[10px] text-cyan-500/60 mb-2">
                  人员情况
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="text-xl font-bold text-rose-400">
                      {disaster.casualties.trapped}
                    </div>
                    <div className="text-[10px] text-cyan-500/60">被困</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-amber-400">
                      {disaster.casualties.injured}
                    </div>
                    <div className="text-[10px] text-cyan-500/60">受伤</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-emerald-400">
                      {disaster.casualties.safe}
                    </div>
                    <div className="text-[10px] text-cyan-500/60">安全</div>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/30 border border-cyber-border/20">
                <div className="text-[10px] text-cyan-500/60 mb-2">
                  所需技能
                </div>
                <div className="flex flex-wrap gap-1">
                  {disaster.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-1 rounded text-xs bg-cyan-500/10 text-cyan-300 border border-cyan-500/30"
                    >
                      {SKILL_NAMES[skill]}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30">
                <div className="text-[10px] text-rose-400/80 mb-1">注意</div>
                <div className="text-xs text-rose-300/80">
                  已派遣到其他现场的机器人无法同时执行任务，请选择"待命"状态且电量充足的机器人。
                </div>
              </div>
            </div>
          </div>
          <div className="md:col-span-2 bg-cyber-dark/40 rounded-xl p-4 border border-cyber-border/30 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-cyan-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                选择机器人
              </h3>
              {selectedRobots.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap max-w-[50%]">
                  {selectedRobots.map((r) => (
                    <span
                      key={r.id}
                      className="px-2 py-1 rounded text-xs bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1"
                    >
                      {r.name}
                      <button
                        onClick={() => handleToggleRobot(r)}
                        className="w-3 h-3 rounded-full bg-cyan-400/30 hover:bg-rose-400/50 flex items-center justify-center text-[9px]"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex-1 overflow-hidden">
              <RobotList
                data={robots}
                selectedId={undefined}
                onSelect={handleToggleRobot}
                requiredSkills={disaster.requiredSkills}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignModal;
