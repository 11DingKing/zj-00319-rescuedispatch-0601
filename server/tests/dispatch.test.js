const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");

const {
  describe,
  it,
  beforeEach,
  afterEach,
  expect,
  runTests,
} = require("./runner");
const { api } = require("./http");
const { createRobot, createDisaster, getRequiredSkills } = require("./factory");

const { readData, writeData } = require("../store");
const robotsRouter = require("../routes/robots");
const disastersRouter = require("../routes/disasters");
const tasksRouter = require("../routes/tasks");

const TEST_PORT = 3099;
const BASE_URL = `http://localhost:${TEST_PORT}`;
const DB_PATH = path.join(__dirname, "..", "data", "db.json");
const DB_BACKUP_PATH = path.join(
  __dirname,
  "..",
  "data",
  "db.json.test-backup",
);

let testServer;
let httpClient;

function startTestServer() {
  return new Promise((resolve, reject) => {
    const app = express();
    app.use(cors());
    app.use(express.json());

    app.get("/api/health", (req, res) => {
      res.json({ status: "ok" });
    });

    app.get("/api/reset", (req, res) => {
      writeData({ robots: [], disasters: [], tasks: [] });
      res.json({ ok: true });
    });

    app.use("/api/robots", robotsRouter);
    app.use("/api/disasters", disastersRouter);
    app.use("/api/tasks", tasksRouter);

    app.use((err, req, res, next) => {
      console.error("Test server error:", err.stack);
      res.status(500).json({ error: err.message });
    });

    testServer = app.listen(TEST_PORT, () => {
      httpClient = api(BASE_URL);
      resolve();
    });

    testServer.on("error", reject);
  });
}

function stopTestServer() {
  return new Promise((resolve) => {
    if (testServer) {
      testServer.close(() => resolve());
    } else {
      resolve();
    }
  });
}

function backupDb() {
  if (fs.existsSync(DB_PATH)) {
    fs.copyFileSync(DB_PATH, DB_BACKUP_PATH);
  }
}

function restoreDb() {
  if (fs.existsSync(DB_BACKUP_PATH)) {
    fs.copyFileSync(DB_BACKUP_PATH, DB_PATH);
    fs.unlinkSync(DB_BACKUP_PATH);
  }
}

function cleanDb() {
  writeData({ robots: [], disasters: [], tasks: [] });
}

async function setup() {
  backupDb();
  await startTestServer();
  cleanDb();
}

async function teardown() {
  await stopTestServer();
  restoreDb();
}

describe("0. 基础设施验证", () => {
  it("测试服务器健康检查", async () => {
    const res = await httpClient.get("/api/health");
    expect(res.ok).toBeTruthy();
    expect(res.body.status).toBe("ok");
  });

  it("数据库重置接口可用", async () => {
    const res = await httpClient.get("/api/reset");
    expect(res.ok).toBeTruthy();
  });
});

describe("1. 灾情上报模块", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("成功上报灾情，返回201和灾情对象", async () => {
    const payload = createDisaster({ type: "earthquake", severity: 5 });
    const res = await httpClient.post("/api/disasters", payload);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.type).toBe("earthquake");
    expect(res.body.severity).toBe(5);
    expect(res.body).toHaveProperty("requiredSkills");
  });

  it("地震灾情自动推导所需技能（搜救+探测+破障+医疗+运输）", async () => {
    const payload = createDisaster({ type: "earthquake" });
    const res = await httpClient.post("/api/disasters", payload);
    const skills = res.body.requiredSkills;
    expect(skills).toContain("search_rescue");
    expect(skills).toContain("detection");
    expect(skills).toContain("obstacle_breaking");
    expect(skills).toContain("medical_aid");
    expect(skills).toContain("transport");
  });

  it("危化品泄漏灾情推导特殊技能组合", async () => {
    const payload = createDisaster({ type: "chemical_leak" });
    const res = await httpClient.post("/api/disasters", payload);
    const skills = res.body.requiredSkills;
    expect(skills).toContain("detection");
    expect(skills).toContain("communication");
    expect(skills).toContain("transport");
    expect(skills).toContain("medical_aid");
  });

  it("灾情列表按严重等级倒序排列", async () => {
    await httpClient.post("/api/disasters", createDisaster({ severity: 2 }));
    await httpClient.post("/api/disasters", createDisaster({ severity: 5 }));
    await httpClient.post("/api/disasters", createDisaster({ severity: 3 }));
    const res = await httpClient.get("/api/disasters");
    expect(res.ok).toBeTruthy();
    const list = res.body;
    expect(list[0].severity).toBeGreaterThanOrEqual(list[1].severity);
    expect(list[1].severity).toBeGreaterThanOrEqual(list[2].severity);
  });

  it("灾情有 gap 字段表示现场缺口数", async () => {
    const payload = createDisaster({ gap: 5 });
    const res = await httpClient.post("/api/disasters", payload);
    expect(res.body.gap).toBe(5);
  });
});

describe("2. 机器人管理模块", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("成功创建机器人", async () => {
    const robot = createRobot({ skills: ["search_rescue", "medical_aid"] });
    const res = await httpClient.post("/api/robots", robot);
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.status).toBe("idle");
    expect(res.body.skills).toHaveLength(2);
  });

  it("机器人默认电量100%、状态idle", async () => {
    const robot = createRobot();
    delete robot.batteryLevel;
    delete robot.status;
    const res = await httpClient.post("/api/robots", robot);
    expect(res.body.batteryLevel).toBe(100);
    expect(res.body.status).toBe("idle");
  });
});

describe("3. 核心调度链路：灾情上报→派单→进展→完成", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("派单成功：任务创建 + 机器人状态working + 灾情gap减1", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        skills: ["search_rescue", "detection", "medical_aid"],
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster({
        type: "earthquake",
        gap: 3,
      }),
    );
    const robot = robotRes.body;
    const disaster = disasterRes.body;

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disaster.id,
      robotId: robot.id,
      type: "search_rescue",
    });

    expect(taskRes.status).toBe(201);
    expect(taskRes.body.status).toBe("assigned");
    expect(taskRes.body.progress).toBe(0);
    expect(taskRes.body.robotId).toBe(robot.id);
    expect(taskRes.body.disasterId).toBe(disaster.id);

    const updatedRobot = await httpClient.get(`/api/robots/${robot.id}`);
    expect(updatedRobot.body.status).toBe("working");
    expect(updatedRobot.body.currentTaskId).toBe(taskRes.body.id);

    const updatedDisaster = await httpClient.get(
      `/api/disasters/${disaster.id}`,
    );
    expect(updatedDisaster.body.gap).toBe(2);
  });

  it('任务有初始进展日志"正在前往现场"', async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    expect(taskRes.body.updates).toHaveLength(1);
    expect(taskRes.body.updates[0].content).toMatch(/前往现场/);
    expect(taskRes.body.updates[0].type).toBe("info");
  });

  it("机器人到达现场：任务状态 in_progress，startedAt 被设置", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });

    const updateRes = await httpClient.put(`/api/tasks/${taskRes.body.id}`, {
      status: "in_progress",
      progress: 10,
    });
    expect(updateRes.body.status).toBe("in_progress");
    expect(updateRes.body.progress).toBe(10);
    expect(updateRes.body).toHaveProperty("startedAt");
    expect(updateRes.body.startedAt).toBeDefined();
  });

  it("现场回传进展：追加日志，进度值更新", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    const taskId = taskRes.body.id;

    const update1 = await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "检测到生命迹象，正在定位",
      type: "detection",
      progress: 25,
    });
    expect(update1.status).toBe(201);
    expect(update1.body.type).toBe("detection");

    const update2 = await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "成功救出1名被困人员",
      type: "success",
      progress: 60,
    });
    expect(update2.status).toBe(201);

    const finalTask = await httpClient.get(`/api/tasks/${taskId}`);
    expect(finalTask.body.updates).toHaveLength(3);
    expect(finalTask.body.progress).toBe(60);
  });

  it("任务完成：状态completed，机器人释放回idle", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    const taskId = taskRes.body.id;
    const robotId = robotRes.body.id;

    await httpClient.put(`/api/tasks/${taskId}`, { status: "in_progress" });

    const completeRes = await httpClient.put(`/api/tasks/${taskId}`, {
      status: "completed",
    });
    expect(completeRes.body.status).toBe("completed");
    expect(completeRes.body.progress).toBe(100);
    expect(completeRes.body).toHaveProperty("completedAt");

    const finalRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(finalRobot.body.status).toBe("idle");
    expect(finalRobot.body.currentTaskId).toBeUndefined();
  });

  it("完整端到端链路：灾情→派单→到达→3次进展→完成", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        skills: ["search_rescue", "detection"],
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster({
        type: "earthquake",
        gap: 1,
      }),
    );
    const robot = robotRes.body;
    const disaster = disasterRes.body;

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disaster.id,
      robotId: robot.id,
      type: "search_rescue",
    });
    const taskId = taskRes.body.id;

    expect(taskRes.status).toBe(201);
    expect(taskRes.body.status).toBe("assigned");

    const afterAssignRobot = await httpClient.get(`/api/robots/${robot.id}`);
    expect(afterAssignRobot.body.status).toBe("working");

    await httpClient.put(`/api/tasks/${taskId}`, {
      status: "in_progress",
      progress: 10,
    });
    await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "到达现场，开始搜救",
      type: "success",
      progress: 20,
    });
    await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "检测到生命迹象",
      type: "detection",
      progress: 50,
    });
    await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "救出被困人员",
      type: "success",
      progress: 90,
    });

    const midTask = await httpClient.get(`/api/tasks/${taskId}`);
    expect(midTask.body.progress).toBe(90);
    expect(midTask.body.updates).toHaveLength(4);

    const completeRes = await httpClient.put(`/api/tasks/${taskId}`, {
      status: "completed",
    });
    expect(completeRes.body.progress).toBe(100);

    const finalRobot = await httpClient.get(`/api/robots/${robot.id}`);
    expect(finalRobot.body.status).toBe("idle");
    expect(finalRobot.body.currentTaskId).toBeUndefined();

    const finalTask = await httpClient.get(`/api/tasks/${taskId}`);
    expect(finalTask.body.status).toBe("completed");
    expect(finalTask.body).toHaveProperty("completedAt");
  });
});

describe("4. 并发调度冲突：同一机器人同时派两个任务只能成一个", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("串行派单：已占用的机器人再派返回409冲突", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disaster1Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "fire" }),
    );
    const disaster2Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "flood" }),
    );
    const robotId = robotRes.body.id;

    const firstTask = await httpClient.post("/api/tasks", {
      disasterId: disaster1Res.body.id,
      robotId,
    });
    expect(firstTask.status).toBe(201);

    const secondTask = await httpClient.post("/api/tasks", {
      disasterId: disaster2Res.body.id,
      robotId,
    });
    expect(secondTask.status).toBe(409);
    expect(secondTask.body).toHaveProperty("error");
  });

  it("并发派单：两个同时请求只有一个成功", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disaster1Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "fire" }),
    );
    const disaster2Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "flood" }),
    );
    const robotId = robotRes.body.id;

    const results = await Promise.allSettled([
      httpClient.post("/api/tasks", {
        disasterId: disaster1Res.body.id,
        robotId,
      }),
      httpClient.post("/api/tasks", {
        disasterId: disaster2Res.body.id,
        robotId,
      }),
    ]);

    const statuses = results.map((r) =>
      r.status === "fulfilled" ? r.value.status : 0,
    );
    const successCount = statuses.filter((s) => s === 201).length;
    const conflictCount = statuses.filter((s) => s === 409).length;

    expect(successCount).toBe(1);
    expect(conflictCount).toBe(1);

    const finalRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(finalRobot.body.status).toBe("working");
    expect(finalRobot.body).toHaveProperty("currentTaskId");

    const tasksRes = await httpClient.get("/api/tasks");
    const activeTasks = tasksRes.body.filter(
      (t) =>
        t.robotId === robotId &&
        ["pending", "assigned", "in_progress"].includes(t.status),
    );
    expect(activeTasks).toHaveLength(1);
  });

  it("任务完成后机器人可被再次派遣", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disaster1Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "fire" }),
    );
    const disaster2Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "flood" }),
    );
    const robotId = robotRes.body.id;

    const task1 = await httpClient.post("/api/tasks", {
      disasterId: disaster1Res.body.id,
      robotId,
    });
    expect(task1.status).toBe(201);

    await httpClient.put(`/api/tasks/${task1.body.id}`, {
      status: "completed",
    });

    const afterCompleteRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(afterCompleteRobot.body.status).toBe("idle");
    expect(afterCompleteRobot.body.currentTaskId).toBeUndefined();

    const task2 = await httpClient.post("/api/tasks", {
      disasterId: disaster2Res.body.id,
      robotId,
    });
    expect(task2.status).toBe(201);
    expect(task2.body.status).toBe("assigned");
  });
});

describe("5. 电量阈值校验：低电量机器人不能被派出", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("电量刚好30%的机器人可以正常派遣", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        batteryLevel: 30,
        status: "idle",
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    expect(taskRes.status).toBe(201);
  });

  it("电量29%的机器人派遣返回409冲突", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        batteryLevel: 29,
        status: "idle",
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    expect(taskRes.status).toBe(409);
    expect(taskRes.body.error).toMatch(/电量不足/);
    expect(taskRes.body.batteryLevel).toBe(29);
    expect(taskRes.body.requiredBatteryLevel).toBe(30);
  });

  it("电量10%的机器人无法派遣，错误信息明确", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        batteryLevel: 10,
        status: "idle",
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
    });
    expect(taskRes.status).toBe(409);

    const finalRobot = await httpClient.get(`/api/robots/${robotRes.body.id}`);
    expect(finalRobot.body.status).toBe("idle");
    expect(finalRobot.body.currentTaskId).toBeUndefined();
  });

  it("非 idle 状态机器人不可派遣", async () => {
    const statuses = ["working", "charging", "maintenance", "offline"];
    for (const status of statuses) {
      await httpClient.get("/api/reset");
      const robotRes = await httpClient.post(
        "/api/robots",
        createRobot({
          status,
          batteryLevel: 100,
        }),
      );
      const disasterRes = await httpClient.post(
        "/api/disasters",
        createDisaster(),
      );

      const taskRes = await httpClient.post("/api/tasks", {
        disasterId: disasterRes.body.id,
        robotId: robotRes.body.id,
      });
      expect(taskRes.status).toBe(409);
      expect(taskRes.body.error).toMatch(new RegExp(status));
    }
  });
});

describe("6. 机器人撤回释放：完成和删除两条路径", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("任务 completed 路径：释放机器人，清空 currentTaskId", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const robotId = robotRes.body.id;

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId,
    });
    const taskId = taskRes.body.id;

    const workingRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(workingRobot.body.status).toBe("working");
    expect(workingRobot.body.currentTaskId).toBe(taskId);

    await httpClient.put(`/api/tasks/${taskId}`, { status: "in_progress" });
    await httpClient.put(`/api/tasks/${taskId}`, { status: "completed" });

    const idleRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(idleRobot.body.status).toBe("idle");
    expect(idleRobot.body.currentTaskId).toBeUndefined();

    const finalTask = await httpClient.get(`/api/tasks/${taskId}`);
    expect(finalTask.body.progress).toBe(100);
    expect(finalTask.body).toHaveProperty("completedAt");
  });

  it("任务 DELETE 路径：删除任务同时释放机器人", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const robotId = robotRes.body.id;

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId,
    });
    const taskId = taskRes.body.id;

    const workingRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(workingRobot.body.status).toBe("working");
    expect(workingRobot.body.currentTaskId).toBe(taskId);

    const deleteRes = await httpClient.delete(`/api/tasks/${taskId}`);
    expect(deleteRes.ok).toBeTruthy();

    const idleRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(idleRobot.body.status).toBe("idle");
    expect(idleRobot.body.currentTaskId).toBeUndefined();

    const taskRes2 = await httpClient.get(`/api/tasks/${taskId}`);
    expect(taskRes2.status).toBe(404);
  });

  it("DELETE 释放后机器人可立即再派遣", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disaster1Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "fire" }),
    );
    const disaster2Res = await httpClient.post(
      "/api/disasters",
      createDisaster({ type: "flood" }),
    );
    const robotId = robotRes.body.id;

    const task1 = await httpClient.post("/api/tasks", {
      disasterId: disaster1Res.body.id,
      robotId,
    });
    expect(task1.status).toBe(201);

    await httpClient.delete(`/api/tasks/${task1.body.id}`);

    const idleRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(idleRobot.body.status).toBe("idle");
    expect(idleRobot.body.currentTaskId).toBeUndefined();

    const task2 = await httpClient.post("/api/tasks", {
      disasterId: disaster2Res.body.id,
      robotId,
    });
    expect(task2.status).toBe(201);
  });

  it("任务 in_progress 状态下 DELETE 也能正确释放机器人", async () => {
    const robotRes = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster(),
    );
    const robotId = robotRes.body.id;

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId,
    });
    const taskId = taskRes.body.id;

    await httpClient.put(`/api/tasks/${taskId}`, {
      status: "in_progress",
      progress: 50,
    });
    await httpClient.post(`/api/tasks/${taskId}/updates`, {
      content: "执行中遇到问题需要撤回",
      type: "warning",
      progress: 55,
    });

    await httpClient.delete(`/api/tasks/${taskId}`);

    const finalRobot = await httpClient.get(`/api/robots/${robotId}`);
    expect(finalRobot.body.status).toBe("idle");
    expect(finalRobot.body.currentTaskId).toBeUndefined();
  });
});

describe("7. 技能匹配：按灾种技能匹配派遣", () => {
  beforeEach(async () => {
    await httpClient.get("/api/reset");
  });

  it("派单时指定任务类型为匹配的技能", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        skills: ["obstacle_breaking", "medical_aid"],
      }),
    );
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster({
        type: "earthquake",
      }),
    );

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
      type: "obstacle_breaking",
    });

    expect(taskRes.status).toBe(201);
    expect(taskRes.body.type).toBe("obstacle_breaking");
  });

  it("灾情 requiredSkills 与机器人 skills 有交集即可派遣", async () => {
    const robotRes = await httpClient.post(
      "/api/robots",
      createRobot({
        skills: ["transport"],
      }),
    );
    const disaster = createDisaster({ type: "flood" });
    const disasterRes = await httpClient.post("/api/disasters", disaster);

    const hasOverlap = disasterRes.body.requiredSkills.some((s) =>
      robotRes.body.skills.includes(s),
    );
    expect(hasOverlap).toBeTruthy();

    const taskRes = await httpClient.post("/api/tasks", {
      disasterId: disasterRes.body.id,
      robotId: robotRes.body.id,
      type: "transport",
    });
    expect(taskRes.status).toBe(201);
  });

  it("多机器人派往同一灾情，gap 依次递减", async () => {
    const r1 = await httpClient.post("/api/robots", createRobot());
    const r2 = await httpClient.post("/api/robots", createRobot());
    const r3 = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster({ gap: 3 }),
    );
    const disasterId = disasterRes.body.id;

    await httpClient.post("/api/tasks", { disasterId, robotId: r1.body.id });
    const d1 = await httpClient.get(`/api/disasters/${disasterId}`);
    expect(d1.body.gap).toBe(2);

    await httpClient.post("/api/tasks", { disasterId, robotId: r2.body.id });
    const d2 = await httpClient.get(`/api/disasters/${disasterId}`);
    expect(d2.body.gap).toBe(1);

    await httpClient.post("/api/tasks", { disasterId, robotId: r3.body.id });
    const d3 = await httpClient.get(`/api/disasters/${disasterId}`);
    expect(d3.body.gap).toBe(0);
  });

  it("gap 减到 0 不再继续为负", async () => {
    const r1 = await httpClient.post("/api/robots", createRobot());
    const r2 = await httpClient.post("/api/robots", createRobot());
    const disasterRes = await httpClient.post(
      "/api/disasters",
      createDisaster({ gap: 0 }),
    );
    const disasterId = disasterRes.body.id;

    await httpClient.post("/api/tasks", { disasterId, robotId: r1.body.id });
    await httpClient.post("/api/tasks", { disasterId, robotId: r2.body.id });

    const finalDisaster = await httpClient.get(`/api/disasters/${disasterId}`);
    expect(finalDisaster.body.gap).toBe(0);
  });
});

(async function main() {
  try {
    await setup();
    const allPassed = await runTests();
    await teardown();
    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error("测试运行异常:", err);
    await teardown();
    process.exit(1);
  }
})();
