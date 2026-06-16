const express = require('express');
const cors = require('cors');
const { readData, writeData } = require('./store');
const { generateSeedData } = require('./seed');

const robotsRouter = require('./routes/robots');
const disastersRouter = require('./routes/disasters');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '救援调度系统后端服务运行中' });
});

app.get('/api/seed', (req, res) => {
  const seedData = generateSeedData();
  writeData(seedData);
  res.json({ 
    message: '数据初始化成功',
    robots: seedData.robots.length,
    disasters: seedData.disasters.length,
    tasks: seedData.tasks.length
  });
});

app.get('/api/stats', (req, res) => {
  const data = readData();
  const stats = {
    robots: {
      total: data.robots.length,
      idle: data.robots.filter(r => r.status === 'idle').length,
      working: data.robots.filter(r => r.status === 'working').length,
      charging: data.robots.filter(r => r.status === 'charging').length,
      maintenance: data.robots.filter(r => r.status === 'maintenance').length,
      offline: data.robots.filter(r => r.status === 'offline').length
    },
    disasters: {
      total: data.disasters.length,
      critical: data.disasters.filter(d => d.severity >= 4).length
    },
    tasks: {
      total: data.tasks.length,
      pending: data.tasks.filter(t => t.status === 'pending').length,
      assigned: data.tasks.filter(t => t.status === 'assigned').length,
      in_progress: data.tasks.filter(t => t.status === 'in_progress').length,
      completed: data.tasks.filter(t => t.status === 'completed').length,
      cancelled: data.tasks.filter(t => t.status === 'cancelled').length
    }
  };
  res.json(stats);
});

app.use('/api/robots', robotsRouter);
app.use('/api/disasters', disastersRouter);
app.use('/api/tasks', tasksRouter);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`🚀 救援调度系统后端服务已启动`);
  console.log(`📍 服务地址: http://localhost:${PORT}`);
  console.log(`📡 API 前缀: /api`);
  console.log(`💡 初始化数据: GET /api/seed`);
  
  const data = readData();
  if (data.robots.length === 0 && data.disasters.length === 0) {
    console.log(`📦 检测到空数据库，正在初始化示例数据...`);
    const seedData = generateSeedData();
    writeData(seedData);
    console.log(`✅ 初始化完成: ${seedData.robots.length} 台机器人, ${seedData.disasters.length} 起灾情, ${seedData.tasks.length} 项任务`);
  } else {
    console.log(`📊 当前数据: ${data.robots.length} 台机器人, ${data.disasters.length} 起灾情, ${data.tasks.length} 项任务`);
  }
});
