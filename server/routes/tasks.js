const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../store");
const dayjs = require("dayjs");

router.get("/", (req, res) => {
  const data = readData();
  res.json(data.tasks);
});

router.get("/:id", (req, res) => {
  const data = readData();
  const task = data.tasks.find((t) => t.id === req.params.id);
  if (!task) {
    return res.status(404).json({ error: "任务不存在" });
  }
  res.json(task);
});

router.post("/", (req, res) => {
  const data = readData();
  const { disasterId, robotId, type } = req.body;

  if (!disasterId || !robotId) {
    return res.status(400).json({ error: "缺少必要参数: disasterId, robotId" });
  }

  const robot = data.robots.find((r) => r.id === robotId);
  if (!robot) {
    return res.status(404).json({ error: "机器人不存在" });
  }

  const MIN_BATTERY_THRESHOLD = 30;
  if (robot.batteryLevel < MIN_BATTERY_THRESHOLD) {
    return res.status(409).json({
      error: `机器人 ${robot.name} 电量不足（当前 ${robot.batteryLevel}%），低于调度阈值 ${MIN_BATTERY_THRESHOLD}%，无法派遣`,
      robotId: robot.id,
      batteryLevel: robot.batteryLevel,
      requiredBatteryLevel: MIN_BATTERY_THRESHOLD,
    });
  }

  if (robot.status !== "idle") {
    return res.status(409).json({
      error: `机器人 ${robot.name} 当前状态为 ${robot.status}，仅 idle 状态可派遣`,
      robotId: robot.id,
      currentStatus: robot.status,
    });
  }

  const activeTask = data.tasks.find(
    (t) =>
      t.robotId === robotId &&
      ["pending", "assigned", "in_progress"].includes(t.status),
  );
  if (robot.currentTaskId || activeTask) {
    const taskId = robot.currentTaskId || activeTask?.id;
    const disaster = data.disasters.find(
      (d) => d.id === (activeTask?.disasterId || ""),
    );
    const location = disaster?.location?.address || "未知现场";
    return res.status(409).json({
      error: `机器人 ${robot.name} 已被派往 ${location}，同一时间只能执行一个任务`,
      robotId: robot.id,
      currentTaskId: taskId,
      disasterLocation: location,
    });
  }

  const taskId = `TASK-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
  const initialUpdate = {
    id: `UPD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    time: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    content: `任务已派遣，机器人 ${robot.name} 正在前往现场`,
    type: "info",
  };

  const newTask = {
    id: taskId,
    disasterId,
    robotId,
    type: type || robot.skills[0],
    status: "assigned",
    assignedAt: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    progress: 0,
    updates: [initialUpdate],
  };

  data.tasks.unshift(newTask);

  const robotIdx = data.robots.findIndex((r) => r.id === robotId);
  if (robotIdx !== -1) {
    data.robots[robotIdx] = {
      ...data.robots[robotIdx],
      status: "working",
      currentTaskId: taskId,
    };
  }

  const disasterIdx = data.disasters.findIndex((d) => d.id === disasterId);
  if (disasterIdx !== -1) {
    data.disasters[disasterIdx] = {
      ...data.disasters[disasterIdx],
      gap: Math.max(0, data.disasters[disasterIdx].gap - 1),
    };
  }

  writeData(data);
  res.status(201).json(newTask);
});

router.put("/:id", (req, res) => {
  const data = readData();
  const idx = data.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "任务不存在" });
  }

  const oldStatus = data.tasks[idx].status;
  const newStatus = req.body.status;

  data.tasks[idx] = { ...data.tasks[idx], ...req.body, id: req.params.id };

  if (newStatus === "in_progress" && oldStatus !== "in_progress") {
    data.tasks[idx].startedAt = dayjs().format("YYYY-MM-DD HH:mm:ss");
  }
  if (newStatus === "completed" && oldStatus !== "completed") {
    data.tasks[idx].completedAt = dayjs().format("YYYY-MM-DD HH:mm:ss");
    data.tasks[idx].progress = 100;

    const robotIdx = data.robots.findIndex(
      (r) => r.id === data.tasks[idx].robotId,
    );
    if (robotIdx !== -1) {
      data.robots[robotIdx] = {
        ...data.robots[robotIdx],
        status: "idle",
        currentTaskId: undefined,
      };
    }
  }

  writeData(data);
  res.json(data.tasks[idx]);
});

router.post("/:id/updates", (req, res) => {
  const data = readData();
  const idx = data.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "任务不存在" });
  }

  const newUpdate = {
    id: `UPD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    time: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    content: req.body.content || "任务进展更新",
    type: req.body.type || "info",
  };

  data.tasks[idx].updates.push(newUpdate);

  if (req.body.progress !== undefined) {
    data.tasks[idx].progress = Math.min(100, Math.max(0, req.body.progress));
  }

  writeData(data);
  res.status(201).json(newUpdate);
});

router.delete("/:id", (req, res) => {
  const data = readData();
  const idx = data.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "任务不存在" });
  }

  const task = data.tasks[idx];
  const robotIdx = data.robots.findIndex((r) => r.id === task.robotId);
  if (robotIdx !== -1 && data.robots[robotIdx].currentTaskId === task.id) {
    data.robots[robotIdx] = {
      ...data.robots[robotIdx],
      status: "idle",
      currentTaskId: undefined,
    };
  }

  const deleted = data.tasks.splice(idx, 1)[0];
  writeData(data);
  res.json(deleted);
});

module.exports = router;
