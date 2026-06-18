# 救援调度系统调度链路说明文档

> 本文档基于现有代码实现梳理，描述从灾情上报 → 机器人匹配 → 派单调度 → 进展回传 → 任务完成的完整链路。

---

## 一、整体架构概览

项目采用前后端分离架构：

```
前端 (React + TypeScript)          后端 (Express + JSON 文件存储)
┌──────────────────────┐          ┌──────────────────────────┐
│  DispatchCenter 页面 │   HTTP   │  /api/disasters  灾情    │
│  ├─ DisasterList     │◄────────►│  /api/robots     机器人  │
│  ├─ RobotList        │          │  /api/tasks      任务    │
│  └─ TaskProgress     │          │  /api/stats      统计    │
└──────────────────────┘          └──────────────────────────┘
```

**核心数据实体**：
- **灾情 (Disaster)**：一起事故现场，有类型、严重等级、所需技能、人员缺口
- **机器人 (Robot)**：救援设备，有技能列表、状态、电量、当前任务ID
- **任务 (Task)**：某台机器人派往某灾情的一次派遣记录，有状态、进度、进展日志

---

## 二、调度链路全流程

### 2.1 第一步：灾情上报 → 确定所需技能

**入口**：前端点击「上报灾情」按钮 → 调用 `POST /api/disasters`

#### 后端代码位置
- 路由：[disasters.js#L41-L66](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/disasters.js#L41-L66)
- 技能匹配函数：[disasters.js#L6-L24](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/disasters.js#L6-L24)

#### 灾种 → 所需技能映射表

| 灾种 (type) | 所需技能 (requiredSkills) |
|------------|--------------------------|
| earthquake 地震 | search_rescue(搜救) + detection(探测) + obstacle_breaking(破障) + medical_aid(医疗) + transport(运输) |
| building_collapse 建筑坍塌 | 同上 |
| fire 火灾 | search_rescue + detection + obstacle_breaking + communication(通信) |
| flood 洪水 | search_rescue + detection + transport + medical_aid |
| typhoon 台风 | 同上 |
| landslide 山体滑坡 | search_rescue + detection + obstacle_breaking + transport |
| chemical_leak 危化泄漏 | detection + communication + transport + medical_aid |

> **关键点**：`getRequiredSkills(type)` 函数是匹配逻辑的核心。每类灾情都有 `search_rescue` 和 `detection` 两个基础技能，再叠加灾种特有的技能。

#### 灾情对象关键字段
```javascript
{
  id: "DIS-xxx",
  type: "earthquake",           // 灾种类型
  severity: 5,                  // 严重等级 1-5
  requiredSkills: [...],        // 由 type 推导出来的所需技能列表
  gap: 5,                       // 现场缺口：还需要多少台机器人
  casualties: { trapped, injured, safe }  // 人员伤亡情况
}
```

---

### 2.2 第二步：机器人智能匹配推荐

**入口**：选中某条灾情后，中间面板自动切换为「匹配推荐」模式

#### 前端代码位置
- 机器人列表匹配逻辑：[RobotList.tsx#L65-L85](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/RobotList.tsx#L65-L85)
- 派单弹窗匹配展示：[AssignModal.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/AssignModal.tsx)

#### 匹配逻辑（分层筛选）

```
全部机器人
    │
    ├─ 第1层：是否可用 (isRobotAvailable)
    │     ├─ status === "idle"       状态是"待命"
    │     ├─ batteryLevel >= 30      电量 ≥ 30%
    │     └─ !currentTaskId          没有正在执行的任务
    │
    ├─ 第2层：技能是否匹配 (isMatchRequired)
    │     └─ requiredSkills.some(skill => robot.skills.includes(skill))
    │        只要机器人有任意一个所需技能就算匹配
    │
    └─ 排序规则：
          匹配的可用机器人  →  不匹配的可用机器人  →  不可用机器人
          （靠前，绿色边框标记）
```

> **关键点**：匹配是「有一个技能重合就算匹配」，不是要求所有技能都匹配。因为一台机器人通常只执行一个工种的任务。

---

### 2.3 第三步：指挥端派单 → 防并发校验

**入口**：派单弹窗中选择机器人 → 点击「确认派遣」→ 循环调用 `POST /api/tasks`

#### 前后端双重校验

| 校验层级 | 代码位置 | 校验逻辑 | 失败表现 |
|---------|---------|---------|---------|
| 前端第1道 | [AssignModal.tsx#L34-L37](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/AssignModal.tsx#L34-L37) | 点击选择时检查 `robot.currentTaskId` | 弹 alert，不让选中 |
| 前端第2道 | [AssignModal.tsx#L48-L55](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/AssignModal.tsx#L48-L55) | 确认派遣时再次筛选有 `currentTaskId` 的机器人 | 弹 alert，列出被占用机器人名称 |
| 后端第1道 | [tasks.js#L33-L36](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L33-L36) | 查 tasks 表中该 robotId 是否有 pending/assigned/in_progress 状态的任务 | 返回 409 冲突 |
| 后端第2道 | [tasks.js#L37](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L37) | 检查 robot 对象的 `currentTaskId` 字段 | 返回 409 冲突 |

> **关键点**：后端做了**双重校验**——既查任务表又查机器人表的 currentTaskId 字段。这是为了防止数据不一致的情况（比如任务表有脏数据但机器人表字段没同步）。

#### 派单成功后的三处联动更新

派单成功时（`POST /api/tasks`），后端会同时更新三个地方的数据：

1. **任务表**：插入一条新任务，状态为 `assigned`，带一条初始进展日志
   ```
   任务 status: assigned → 已派遣
   任务 progress: 0%
   任务 updates: ["任务已派遣，机器人 xxx 正在前往现场"]
   ```

2. **机器人表**：机器人状态改为 `working`，记录 `currentTaskId`
   ```
   机器人 status: idle → working
   机器人 currentTaskId: 新任务的ID
   ```

3. **灾情表**：缺口数 gap 减 1
   ```
   灾情 gap: N → N-1（至少减到 0）
   ```

代码位置：[tasks.js#L57-L85](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L57-L85)

---

### 2.4 第四步：机器人到达现场 → 任务进入执行中

**注意**：这一步是**前端模拟**的自动流程，不是真实机器人上报。

#### 代码位置
[App.tsx#L116-L133](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/App.tsx#L116-L133)

#### 流程
```
派单成功（任务 status = assigned）
    │
    ▼  setTimeout 3 秒后
    │
    ├─ PUT /tasks/:id { status: "in_progress", progress: 10 }
    │     → 触发后端设置 startedAt 时间
    │
    └─ POST /tasks/:id/updates { content: "已到达现场，开始执行任务", type: "success" }
          → 任务进度变为 10%
```

> **关键点**：3 秒延迟是前端模拟「机器人赶往现场」的过程。真实场景下这个状态变更应该由机器人端实际到达后上报触发。

---

### 2.5 第五步：现场进展回传 → 任务推进

**入口**：任务进度面板点击「回传进展」按钮 → 调用 `POST /api/tasks/:id/updates`

#### 后端代码位置
[tasks.js#L124-L146](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L124-L146)

#### 进展回传的效果
1. **追加进展日志**：push 一条新 update 到任务的 `updates` 数组
2. **更新进度值**：如果传了 `progress` 参数，更新任务的 `progress` 字段（夹在 0-100 之间）

#### 进展类型 (update.type)
| 类型 | 含义 | 前端显示颜色 |
|-----|------|-------------|
| info | 普通信息 | 青色 |
| success | 完成节点 | 绿色 |
| warning | 告警 | 黄色 |
| danger | 危险 | 红色 |
| detection | 探测发现 | 紫色 |

#### 任务状态变更
状态变更走 `PUT /api/tasks/:id` 接口，后端会根据状态变化做自动处理：

- **assigned → in_progress**：自动设置 `startedAt`（开始时间）
- **任意状态 → completed**：
  - 自动设置 `completedAt`（完成时间）
  - 自动把 `progress` 设为 100
  - **自动释放机器人**：机器人 status 改回 `idle`，清空 `currentTaskId`

代码位置：[tasks.js#L103-L118](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L103-L118)

---

### 2.6 第六步：任务完成 / 取消 → 机器人释放

#### 任务完成 (status = completed)
触发位置：
- 后端：任务状态转到 completed 时自动处理
- 代码：[tasks.js#L106-L117](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L106-L117)

联动效果：
```
任务 status → completed
任务 progress → 100
任务 completedAt → 当前时间
机器人 status → idle
机器人 currentTaskId → 清空
```

#### 任务取消 / 删除
触发位置：`DELETE /api/tasks/:id`
代码：[tasks.js#L148-L167](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js#L148-L167)

联动效果：
```
任务被删除
机器人 currentTaskId 如果是这个任务 → 清空
机器人 status → idle
```

> **注意**：删除任务时**不会**把灾情的 gap 加回去。也就是说任务取消不影响缺口数。

---

## 三、调派状态流转图

### 3.1 任务状态流转

```
                     ┌─────────────┐
                     │   pending   │  待派遣（已创建但未分配机器人）
                     └──────┬──────┘
                            │  分配机器人
                            ▼
                     ┌─────────────┐
                     │  assigned   │  已派遣（机器人正在赶往现场）
                     └──────┬──────┘
                            │  到达现场，开始执行
                            ▼
                     ┌─────────────┐
              ┌────►│ in_progress │  进行中（正在执行任务）
              │      └──────┬──────┘
              │             │
   进展回传推进进度         │  任务全部完成
              │             │
              └─────┐       ▼
                     ┌─────────────┐
                     │  completed  │  已完成
                     └─────────────┘

                     ┌─────────────┐
                     │  cancelled  │  已取消（任意状态都可能被取消）
                     └─────────────┘
```

**状态枚举**（共 5 种）：
- `pending` - 待派遣
- `assigned` - 已派遣
- `in_progress` - 进行中
- `completed` - 已完成
- `cancelled` - 已取消

---

### 3.2 机器人状态流转

```
                ┌─────────────┐
                │    idle     │  待命（可用，可被派遣）
                └──────┬──────┘
                       │  派单成功
                       ▼
                ┌─────────────┐
          ┌────►│   working   │  作业中（正在执行任务）
          │     └──────┬──────┘
          │            │
   任务执行中          │  任务完成 / 取消
          │            │
          └─────┐      ▼
                ┌─────────────┐
                │    idle     │  回到待命状态
                └─────────────┘

  其他状态（不参与调度）：
  ┌──────────┐  ┌────────────┐  ┌──────────┐
  │ charging │  │maintenance │  │ offline  │
  │  充电中   │  │   维护中    │  │  离线    │
  └──────────┘  └────────────┘  └──────────┘
```

**机器人状态枚举**（共 5 种）：
- `idle` - 待命（可被派遣）
- `working` - 作业中（有任务在身）
- `charging` - 充电中
- `maintenance` - 维护中
- `offline` - 离线

> **关键点**：只有 `idle` 状态且电量 ≥ 30% 的机器人才会被判定为可用。充电、维护、离线状态的机器人都不能派遣。

---

### 3.3 完整调度链路时序图

```
  指挥端         前端App        后端API         机器人
    │              │             │              │
    │  上报灾情    │             │              │
    ├─────────────►│  POST /disasters           │
    │              ├────────────►│              │
    │              │             │ 生成灾情记录 │
    │              │             │ 推导所需技能 │
    │              │◄────────────┤              │
    │              │  返回灾情    │              │
    │              │             │              │
    │  查看可用机器人            │              │
    ├─────────────►│  前端筛选   │              │
    │              │  - idle状态 │              │
    │              │  - 电量≥30% │              │
    │              │  - 技能匹配 │              │
    │              │             │              │
    │  选择机器人派遣            │              │
    ├─────────────►│             │              │
    │              │  前端校验   │              │
    │              │  - 有任务？ │              │
    │              │             │              │
    │              │  POST /tasks               │
    │              ├────────────►│              │
    │              │             │  后端校验    │
    │              │             │  - 查任务表  │
    │              │             │  - 查机器人  │
    │              │             │              │
    │              │             │  创建任务    │
    │              │             │  status=assigned
    │              │             │  机器人状态→working
    │              │             │  灾情gap-1  │
    │              │◄────────────┤              │
    │              │  返回任务    │              │
    │              │             │              │
    │              │  模拟3秒后  │              │
    │              │  机器人到达  │              │
    │              │  PUT /tasks               │
    │              │  status=in_progress       │
    │              ├────────────►│              │
    │              │             │  设置startedAt
    │              │◄────────────┤              │
    │              │             │              │
    │  回传进展                   │              │
    ├─────────────►│             │              │
    │              │  POST /tasks/:id/updates  │
    │              ├────────────►│              │
    │              │             │  追加进展日志
    │              │             │  更新进度值  │
    │              │◄────────────┤              │
    │              │             │              │
    │  任务完成                   │              │
    ├─────────────►│             │              │
    │              │  PUT /tasks               │
    │              │  status=completed         │
    │              ├────────────►│              │
    │              │             │  progress=100
    │              │             │  设置completedAt
    │              │             │  机器人释放→idle
    │              │◄────────────┤              │
    │              │             │              │
```

---

## 四、关键数据关联

### 4.1 三表关联关系

```
disasters (灾情)
    │
    ├─ id  ─────────────────┐
    │                        │
    ├─ requiredSkills       │  通过技能匹配
    │                        │
    └─ gap (缺口数)          │
                             │
robots (机器人)              │
    │                        │
    ├─ id  ──────────────┐  │
    │                    │  │
    ├─ skills  ◄─────────┘  │  技能匹配
    │                    │  │
    ├─ status            │  │
    ├─ batteryLevel      │  │
    └─ currentTaskId ──┐ │  │
                       │ │  │
tasks (任务)           │ │  │
    │                  │ │  │
    ├─ id  ◄───────────┘ │  │
    ├─ disasterId ◄──────┘  │
    ├─ robotId ◄────────────┘
    ├─ status
    ├─ progress
    └─ updates[]
```

### 4.2 关键约束关系

| 约束 | 说明 | 校验位置 |
|-----|------|---------|
| 一台机器人同一时间只能有一个活跃任务 | 活跃任务 = pending/assigned/in_progress 状态 | 后端 tasks.js #L33-L47 |
| 机器人 currentTaskId 必须与活跃任务一致 | 双重保险，防止数据不一致 | 后端 tasks.js #L37 |
| 只有 idle 状态且电量≥30% 的机器人可派遣 | 前端筛选规则 | 前端 RobotList.tsx #L70-L76 |
| 任务完成自动释放机器人 | status→completed 时触发 | 后端 tasks.js #L106-L117 |
| 派单成功灾情 gap 减 1 | 缺口数同步减少 | 后端 tasks.js #L79-L85 |

---

## 五、关于"低电量自动撤回"

### 当前实现状态：❌ 尚未实现

根据对现有代码的全面检索，**目前系统中没有实现"机器人电量低自动撤回"的功能**。

### 现有与电量相关的逻辑

1. **派单门槛**：电量低于 30% 的机器人不参与调度（前端筛选）
   - 代码：[RobotList.tsx#L70-L76](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/RobotList.tsx#L70-L76)

2. **低电量告警统计**：首页面板显示"低电量警报"数量
   - 定义：电量 < 30% 且不在充电状态的机器人
   - 代码：[DispatchCenter.tsx#L48-L50](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/pages/DispatchCenter.tsx#L48-L50)

3. **电量显示颜色分级**：
   - ≥60% → 绿色
   - 30%-60% → 黄色
   - <30% → 红色
   - 代码：[RobotList.tsx#L59-L63](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/RobotList.tsx#L59-L63)

### 如果要实现低电量自动撤回，建议方案

如果后续需要实现这个功能，可以按以下思路扩展：

1. **后端轮询 / 定时任务**：在后端加一个定时器，定期检查所有 working 状态的机器人电量
2. **触发阈值**：比如电量低于 20% 时触发自动撤回
3. **撤回动作**：
   - 创建一条"电量不足，紧急返航"的进展日志
   - 任务状态可以设为 `cancelled` 或新增 `recalled` 状态
   - 机器人状态设为 `charging` 或 `returning`
   - 灾情 gap 加回去（因为机器人撤回来了，缺口又出现了）
4. **实现位置**：可以在 `server/index.js` 中加一个 `setInterval` 定时任务

---

## 六、核心代码索引

### 后端 (server/)

| 文件 | 功能 | 关键行 |
|-----|------|-------|
| [routes/disasters.js](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/disasters.js) | 灾情 CRUD + 技能推导 | #L6-L24 (getRequiredSkills) |
| [routes/robots.js](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/robots.js) | 机器人 CRUD | - |
| [routes/tasks.js](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/routes/tasks.js) | 任务 CRUD + 派单逻辑 | #L20-L89 (派单)、#L91-L122 (状态变更)、#L124-L146 (进展回传) |
| [store.js](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/store.js) | JSON 文件读写 | - |
| [seed.js](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/server/seed.js) | 种子数据生成 | #L16-L34 (技能映射) |

### 前端 (src/)

| 文件 | 功能 | 关键行 |
|-----|------|-------|
| [App.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/App.tsx) | 全局状态 + 数据轮询 | #L90-L138 (handleAssignTask) |
| [pages/DispatchCenter.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/pages/DispatchCenter.tsx) | 调度中心页面 | - |
| [components/RobotList.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/RobotList.tsx) | 机器人列表 + 匹配筛选 | #L65-L85 (匹配逻辑) |
| [components/AssignModal.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/AssignModal.tsx) | 派单弹窗 | #L28-L55 (前端校验) |
| [components/TaskProgress.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/TaskProgress.tsx) | 任务进度面板 | - |
| [components/UpdateTaskModal.tsx](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/components/UpdateTaskModal.tsx) | 进展回传弹窗 | - |
| [types/index.ts](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/types/index.ts) | TypeScript 类型定义 | - |
| [services/api.ts](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/services/api.ts) | API 封装 | - |

---

## 七、数据轮询机制

前端通过 **5 秒轮询**来保持数据同步：

```javascript
const POLL_INTERVAL = 5000;  // 5秒

useEffect(() => {
  const timer = setInterval(() => {
    fetchAllData();  // 同时拉取 robots、disasters、tasks 三份数据
  }, POLL_INTERVAL);
  return () => clearInterval(timer);
}, [fetchAllData]);
```

代码位置：[App.tsx#L24, #L67-L72](file:///Users/huangding/Documents/SOLOCODE%203/0615/mbp/zj-00319-rescuedispatch-4/src/App.tsx#L67-L72)

> 这意味着任何状态变更（派单、进展、完成）都会在最多 5 秒内同步到所有打开的页面。

---

*文档版本: v1.0 · 基于当前代码实现整理*
