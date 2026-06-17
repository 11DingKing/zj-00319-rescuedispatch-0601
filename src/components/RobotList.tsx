import React from "react";
import type { Robot } from "../types";
import { SKILL_NAMES } from "../data/mockData";

interface RobotListProps {
  data: Robot[];
  selectedId?: string;
  onSelect?: (robot: Robot) => void;
  requiredSkills?: string[];
  onAssign?: () => void;
}

const RobotList: React.FC<RobotListProps> = ({
  data,
  selectedId,
  onSelect,
  requiredSkills,
  onAssign,
}) => {
  const getStatusConfig = (status: Robot["status"]) => {
    const configs: Record<
      Robot["status"],
      { label: string; bg: string; text: string; dot: string }
    > = {
      idle: {
        label: "待命",
        bg: "bg-emerald-500/15",
        text: "text-emerald-400",
        dot: "bg-emerald-400",
      },
      working: {
        label: "作业中",
        bg: "bg-cyan-500/15",
        text: "text-cyan-400",
        dot: "bg-cyan-400",
      },
      charging: {
        label: "充电中",
        bg: "bg-amber-500/15",
        text: "text-amber-400",
        dot: "bg-amber-400",
      },
      maintenance: {
        label: "维护中",
        bg: "bg-purple-500/15",
        text: "text-purple-400",
        dot: "bg-purple-400",
      },
      offline: {
        label: "离线",
        bg: "bg-slate-500/15",
        text: "text-slate-400",
        dot: "bg-slate-400",
      },
    };
    return configs[status];
  };

  const getBatteryColor = (level: number) => {
    if (level >= 60) return "bg-emerald-400";
    if (level >= 30) return "bg-amber-400";
    return "bg-rose-400";
  };

  const isMatchRequired = (robot: Robot) => {
    if (!requiredSkills || requiredSkills.length === 0) return true;
    return requiredSkills.some((skill) => robot.skills.includes(skill as any));
  };

  const isRobotAvailable = (robot: Robot) => {
    return (
      robot.status === "idle" &&
      robot.batteryLevel >= 30 &&
      !robot.currentTaskId
    );
  };

  const availableRobots = data.filter(isRobotAvailable);
  const matchedRobots = availableRobots.filter(isMatchRequired);
  const busyRobots = data.filter((r) => !isRobotAvailable(r));
  const sortedData = [
    ...matchedRobots,
    ...availableRobots.filter((r) => !isMatchRequired(r)),
    ...busyRobots,
  ];

  return (
    <div className="h-full flex flex-col">
      {requiredSkills && (
        <div className="mb-3 p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs text-cyan-400 font-semibold">
              智能匹配推荐
            </div>
            <div className="text-xs">
              <span className="text-emerald-400 font-bold">
                {matchedRobots.length}
              </span>
              <span className="text-cyan-500/60">
                {" "}
                / {availableRobots.length} 台可用
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {requiredSkills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
              >
                需要: {SKILL_NAMES[skill as keyof typeof SKILL_NAMES]}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto pr-1 space-y-2">
        {sortedData.map((robot) => {
          const statusConf = getStatusConfig(robot.status);
          const isSelected = selectedId === robot.id;
          const isMatch = isMatchRequired(robot);
          const isAvailable = isRobotAvailable(robot);
          const isOccupied = !!robot.currentTaskId;

          return (
            <div
              key={robot.id}
              onClick={() => isAvailable && onSelect?.(robot)}
              className={`relative rounded-xl p-3 transition-all duration-300 ${
                !isAvailable
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              } ${
                isSelected
                  ? "bg-cyan-500/15 border-2 border-cyan-400/50 shadow-lg shadow-cyan-500/20"
                  : isMatch && isAvailable
                    ? "bg-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/40"
                    : "bg-cyber-dark/40 border border-cyber-border/30 hover:border-cyan-500/30"
              }`}
            >
              {isOccupied && (
                <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold z-10">
                  已占用
                </div>
              )}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-cyan-200">
                      {robot.name}
                    </span>
                    {isMatch && isAvailable && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        匹配
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-cyan-500/50 mt-0.5">
                    {robot.id} · {robot.model}
                  </div>
                </div>
                <div
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${statusConf.bg} ${statusConf.text} text-[10px] font-semibold flex-shrink-0`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${statusConf.dot} ${robot.status === "working" ? "animate-pulse" : ""}`}
                  />
                  {statusConf.label}
                </div>
              </div>
              <div className="mb-2">
                <div className="flex items-center justify-between text-[10px] mb-1">
                  <span className="text-cyan-500/60">电量</span>
                  <span
                    className={`font-bold ${robot.batteryLevel >= 60 ? "text-emerald-400" : robot.batteryLevel >= 30 ? "text-amber-400" : "text-rose-400"}`}
                  >
                    {robot.batteryLevel}%
                  </span>
                </div>
                <div className="h-1.5 bg-cyber-dark rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getBatteryColor(robot.batteryLevel)}`}
                    style={{ width: `${robot.batteryLevel}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mb-2">
                {robot.skills.map((skill) => (
                  <span
                    key={skill}
                    className={`px-1.5 py-0.5 rounded text-[9px] ${
                      requiredSkills?.includes(skill)
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-cyan-500/10 text-cyan-400/80 border border-cyan-500/20"
                    }`}
                  >
                    {SKILL_NAMES[skill]}
                  </span>
                ))}
              </div>
              <div className="text-[10px] text-cyan-500/50 flex items-center gap-1">
                <svg
                  className="w-3 h-3"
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
                {robot.location.address}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RobotList;
