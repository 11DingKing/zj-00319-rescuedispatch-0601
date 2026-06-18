const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../store");
const dayjs = require("dayjs");

router.get("/", (req, res) => {
  const data = readData();
  res.json(data.robots);
});

router.get("/:id", (req, res) => {
  const data = readData();
  const robot = data.robots.find((r) => r.id === req.params.id);
  if (!robot) {
    return res.status(404).json({ error: "机器人不存在" });
  }
  res.json(robot);
});

router.post("/", (req, res) => {
  const data = readData();
  const newRobot = {
    ...req.body,
    id: `ROB-${Date.now()}`,
    status: req.body.status !== undefined ? req.body.status : "idle",
    batteryLevel:
      req.body.batteryLevel !== undefined ? req.body.batteryLevel : 100,
    deployDate: dayjs().format("YYYY-MM-DD"),
  };
  data.robots.unshift(newRobot);
  writeData(data);
  res.status(201).json(newRobot);
});

router.put("/:id", (req, res) => {
  const data = readData();
  const idx = data.robots.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "机器人不存在" });
  }
  data.robots[idx] = { ...data.robots[idx], ...req.body, id: req.params.id };
  writeData(data);
  res.json(data.robots[idx]);
});

router.delete("/:id", (req, res) => {
  const data = readData();
  const idx = data.robots.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "机器人不存在" });
  }
  const deleted = data.robots.splice(idx, 1)[0];
  writeData(data);
  res.json(deleted);
});

module.exports = router;
