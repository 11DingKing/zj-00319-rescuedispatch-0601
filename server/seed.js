const dayjs = require('dayjs');

const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const pickMultiRandom = (arr, min = 1, max = arr.length) => {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  const count = randomBetween(min, Math.min(max, arr.length));
  return shuffled.slice(0, count);
};

const SKILLS = ['search_rescue', 'obstacle_breaking', 'transport', 'medical_aid', 'detection', 'communication'];
const DISASTER_TYPES = ['earthquake', 'fire', 'flood', 'typhoon', 'landslide', 'chemical_leak', 'building_collapse'];
const ROBOT_MODELS = ['RR-X1', 'RR-X2 Pro', 'RS-Scout', 'RD-Breaker', 'RT-Cargo', 'RM-Medic', 'RD-Sentinel'];
const REGIONS = ['北京市', '上海市', '广东省广州市', '四川省成都市', '湖北省武汉市', '陕西省西安市', '江苏省南京市', '浙江省杭州市', '山东省青岛市', '辽宁省沈阳市', '云南省昆明市', '福建省厦门市', '河南省郑州市', '湖南省长沙市', '安徽省合肥市'];

const getRequiredSkills = (type) => {
  const base = ['search_rescue', 'detection'];
  switch (type) {
    case 'earthquake':
    case 'building_collapse':
      return [...base, 'obstacle_breaking', 'medical_aid', 'transport'];
    case 'fire':
      return [...base, 'obstacle_breaking', 'communication'];
    case 'flood':
    case 'typhoon':
      return [...base, 'transport', 'medical_aid'];
    case 'landslide':
      return [...base, 'obstacle_breaking', 'transport'];
    case 'chemical_leak':
      return ['detection', 'communication', 'transport', 'medical_aid'];
    default:
      return base;
  }
};

const generateRobots = (count) => {
  const statuses = ['idle', 'working', 'charging', 'maintenance', 'offline'];
  const weights = [0.35, 0.4, 0.15, 0.05, 0.05];
  
  const robots = [];
  for (let i = 0; i < count; i++) {
    let rand = Math.random();
    let status = 'idle';
    let cumWeight = 0;
    for (let j = 0; j < statuses.length; j++) {
      cumWeight += weights[j];
      if (rand < cumWeight) {
        status = statuses[j];
        break;
      }
    }
    
    robots.push({
      id: `ROB-${String(i + 1).padStart(4, '0')}`,
      name: `救援者-${String(i + 1).padStart(3, '0')}`,
      model: pickRandom(ROBOT_MODELS),
      skills: pickMultiRandom(SKILLS, 1, 3),
      status,
      batteryLevel: status === 'charging' ? randomBetween(10, 80) : status === 'working' ? randomBetween(30, 95) : randomBetween(60, 100),
      location: {
        lat: 30 + Math.random() * 15,
        lng: 105 + Math.random() * 20,
        address: pickRandom(REGIONS)
      },
      deployDate: dayjs().subtract(randomBetween(1, 365), 'day').format('YYYY-MM-DD')
    });
  }
  return robots;
};

const generateDisasters = (count) => {
  const disasters = [];
  for (let i = 0; i < count; i++) {
    const type = pickRandom(DISASTER_TYPES);
    const severity = randomBetween(2, 5);
    const trapped = randomBetween(0, severity * 8);
    disasters.push({
      id: `DIS-${Date.now()}-${i}`,
      type,
      location: {
        lat: 30 + Math.random() * 15,
        lng: 105 + Math.random() * 20,
        address: pickRandom(REGIONS),
        region: pickRandom(REGIONS)
      },
      severity,
      reportTime: dayjs().subtract(randomBetween(0, 48), 'hour').format('YYYY-MM-DD HH:mm:ss'),
      casualties: {
        trapped,
        injured: randomBetween(trapped, trapped + 20),
        safe: randomBetween(50, 500)
      },
      requiredSkills: getRequiredSkills(type),
      gap: randomBetween(2, 10)
    });
  }
  return disasters.sort((a, b) => b.severity - a.severity);
};

const generateTaskUpdates = (progress, status, skill) => {
  const updates = [];
  const eventTemplates = {
    search_rescue: {
      detection: '检测到生命迹象，坐标已上传',
      success: '成功救出被困人员',
      info: '完成区域扫描，未发现异常',
      warning: '检测到余震风险，暂停作业',
      danger: '前方结构不稳定，请求支援'
    },
    obstacle_breaking: {
      success: '成功清除障碍物',
      info: '正在清理通道，预计还需30分钟',
      detection: '检测到可通行路径',
      warning: '液压系统温度过高，需要冷却',
      danger: '作业面出现裂缝，紧急撤离'
    },
    transport: {
      success: '物资送达指定位置',
      info: '运输途中，进度正常',
      detection: '发现临时停靠点',
      warning: '道路受阻，切换备用路线',
      danger: '电量不足，需要紧急返航'
    },
    medical_aid: {
      success: '伤员急救处理完成',
      info: '正在进行伤情评估',
      detection: '发现重伤员，需要优先处理',
      warning: '医疗物资不足，请求补给',
      danger: '伤员情况恶化，需要转运'
    },
    detection: {
      success: '环境检测完成，数据已提交',
      info: '正在采集环境样本',
      detection: `检测到有害气体，浓度${randomBetween(5, 50)}ppm`,
      warning: '传感器需要校准',
      danger: '辐射值超标，需立即撤离'
    },
    communication: {
      success: '通信中继建立完成',
      info: '信号覆盖范围正常',
      detection: '检测到应急频率信号',
      warning: '信号受干扰，启用备用频道',
      danger: '通信设备受损，需要维修'
    }
  };
  
  const templates = eventTemplates[skill];
  const numUpdates = status === 'pending' ? 0 : randomBetween(2, 6);
  const types = Object.keys(templates);
  
  for (let i = 0; i < numUpdates; i++) {
    const updateType = i === numUpdates - 1 && status === 'completed' ? 'success' : pickRandom(types);
    updates.push({
      id: `UPD-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 6)}`,
      time: dayjs().subtract(randomBetween(0, Math.max(1, numUpdates - i)), 'hour')
        .subtract(randomBetween(0, 59), 'minute')
        .format('YYYY-MM-DD HH:mm:ss'),
      content: templates[updateType],
      type: updateType
    });
  }
  
  return updates.sort((a, b) => a.time.localeCompare(b.time));
};

const generateTasks = (disasters, robots) => {
  const tasks = [];
  const workingRobots = robots.filter(r => r.status === 'working');
  const taskStatuses = ['in_progress', 'assigned', 'pending', 'completed'];
  
  workingRobots.forEach((robot, idx) => {
    const disaster = disasters[idx % disasters.length];
    const status = idx < Math.floor(workingRobots.length * 0.6) ? 'in_progress' : pickRandom(taskStatuses);
    const matchedSkill = robot.skills.find(s => disaster.requiredSkills.includes(s)) || robot.skills[0];
    const progress = status === 'completed' ? 100 : status === 'in_progress' ? randomBetween(10, 90) : 0;
    
    const assignedAt = dayjs().subtract(randomBetween(1, 72), 'hour');
    const task = {
      id: `TASK-${String(idx + 1).padStart(5, '0')}`,
      disasterId: disaster.id,
      robotId: robot.id,
      type: matchedSkill,
      status,
      assignedAt: assignedAt.format('YYYY-MM-DD HH:mm:ss'),
      startedAt: status !== 'pending' && status !== 'assigned' ? assignedAt.add(randomBetween(10, 60), 'minute').format('YYYY-MM-DD HH:mm:ss') : undefined,
      completedAt: status === 'completed' ? assignedAt.add(randomBetween(2, 12), 'hour').format('YYYY-MM-DD HH:mm:ss') : undefined,
      progress,
      updates: generateTaskUpdates(progress, status, matchedSkill)
    };
    robot.currentTaskId = task.id;
    tasks.push(task);
  });
  
  return tasks;
};

const generateSeedData = () => {
  const robots = generateRobots(60);
  const disasters = generateDisasters(8);
  const tasks = generateTasks(disasters, robots);
  return { robots, disasters, tasks };
};

module.exports = { generateSeedData };
