import dayjs from 'dayjs'
import type {
  Robot, DisasterReport, Task, TrainingSpace, SceneApplication,
  DomainDeployment, OperationData, TrainingBase, RobotSkill, DisasterType
} from '../types'

const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const pickRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
const pickMultiRandom = <T>(arr: T[], min = 1, max = arr.length): T[] => {
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  const count = randomBetween(min, Math.min(max, arr.length))
  return shuffled.slice(0, count)
}

const SKILLS: RobotSkill[] = ['search_rescue', 'obstacle_breaking', 'transport', 'medical_aid', 'detection', 'communication']
const SKILL_NAMES: Record<RobotSkill, string> = {
  search_rescue: '生命搜救',
  obstacle_breaking: '破障救援',
  transport: '物资运输',
  medical_aid: '医疗辅助',
  detection: '环境检测',
  communication: '通信中继'
}

const DISASTER_TYPES: DisasterType[] = ['earthquake', 'fire', 'flood', 'typhoon', 'landslide', 'chemical_leak', 'building_collapse']
const DISASTER_NAMES: Record<DisasterType, string> = {
  earthquake: '地震',
  fire: '火灾',
  flood: '洪涝',
  typhoon: '台风',
  landslide: '山体滑坡',
  chemical_leak: '化学品泄漏',
  building_collapse: '建筑坍塌'
}

const ROBOT_MODELS = ['RR-X1', 'RR-X2 Pro', 'RS-Scout', 'RD-Breaker', 'RT-Cargo', 'RM-Medic', 'RD-Sentinel']
const REGIONS = ['北京市', '上海市', '广东省广州市', '四川省成都市', '湖北省武汉市', '陕西省西安市', '江苏省南京市', '浙江省杭州市', '山东省青岛市', '辽宁省沈阳市', '云南省昆明市', '福建省厦门市', '河南省郑州市', '湖南省长沙市', '安徽省合肥市']

export { SKILLS, SKILL_NAMES, DISASTER_TYPES, DISASTER_NAMES }

export const generateRobots = (count: number): Robot[] => {
  const statuses: Robot['status'][] = ['idle', 'working', 'charging', 'maintenance', 'offline']
  const weights = [0.35, 0.4, 0.15, 0.05, 0.05]
  
  const robots: Robot[] = []
  for (let i = 0; i < count; i++) {
    let rand = Math.random()
    let status: Robot['status'] = 'idle'
    let cumWeight = 0
    for (let j = 0; j < statuses.length; j++) {
      cumWeight += weights[j]
      if (rand < cumWeight) {
        status = statuses[j]
        break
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
    })
  }
  return robots
}

export const generateDisasters = (count: number): DisasterReport[] => {
  const disasters: DisasterReport[] = []
  for (let i = 0; i < count; i++) {
    const type = pickRandom(DISASTER_TYPES)
    const severity = randomBetween(2, 5) as 1 | 2 | 3 | 4 | 5
    const trapped = randomBetween(0, severity * 8)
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
    })
  }
  return disasters.sort((a, b) => b.severity - a.severity)
}

const getRequiredSkills = (type: DisasterType): RobotSkill[] => {
  const base: RobotSkill[] = ['search_rescue', 'detection']
  switch (type) {
    case 'earthquake':
    case 'building_collapse':
      return [...base, 'obstacle_breaking', 'medical_aid', 'transport']
    case 'fire':
      return [...base, 'obstacle_breaking', 'communication']
    case 'flood':
    case 'typhoon':
      return [...base, 'transport', 'medical_aid']
    case 'landslide':
      return [...base, 'obstacle_breaking', 'transport']
    case 'chemical_leak':
      return ['detection', 'communication', 'transport', 'medical_aid']
    default:
      return base
  }
}

export const generateTasks = (disasters: DisasterReport[], robots: Robot[]): Task[] => {
  const tasks: Task[] = []
  const workingRobots = robots.filter(r => r.status === 'working')
  const taskStatuses: Task['status'][] = ['in_progress', 'assigned', 'pending', 'completed']
  
  workingRobots.forEach((robot, idx) => {
    const disaster = disasters[idx % disasters.length]
    const status = idx < Math.floor(workingRobots.length * 0.6) ? 'in_progress' : pickRandom(taskStatuses)
    const matchedSkill = robot.skills.find(s => disaster.requiredSkills.includes(s)) || robot.skills[0]
    const progress = status === 'completed' ? 100 : status === 'in_progress' ? randomBetween(10, 90) : 0
    
    const assignedAt = dayjs().subtract(randomBetween(1, 72), 'hour')
    const task: Task = {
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
    }
    robot.currentTaskId = task.id
    tasks.push(task)
  })
  
  return tasks
}

const generateTaskUpdates = (progress: number, status: Task['status'], skill: RobotSkill) => {
  const updates: Task['updates'] = []
  const eventTemplates: Record<RobotSkill, Record<string, string>> = {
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
  }
  
  const templates = eventTemplates[skill]
  const numUpdates = status === 'pending' ? 0 : randomBetween(2, 6)
  const types = Object.keys(templates) as Array<keyof typeof templates>
  
  for (let i = 0; i < numUpdates; i++) {
    const updateType = i === numUpdates - 1 && status === 'completed' ? 'success' : pickRandom(types)
    updates.push({
      id: `UPD-${Date.now()}-${i}`,
      time: dayjs().subtract(randomBetween(0, Math.max(1, numUpdates - i)), 'hour')
        .subtract(randomBetween(0, 59), 'minute')
        .format('YYYY-MM-DD HH:mm:ss'),
      content: templates[updateType as keyof typeof templates],
      type: updateType as Task['updates'][0]['type']
    })
  }
  
  return updates.sort((a, b) => a.time.localeCompare(b.time))
}

export const generateTrainingSpaces = (): TrainingSpace[] => {
  const names = ['国家应急救援训练基地', '城市综合实训中心', '人形机器人验证场', '特种作业实训空间', '灾害模拟训练馆']
  const cities = ['北京朝阳', '上海浦东', '成都高新', '武汉光谷', '西安经开', '南京江宁', '杭州余杭', '深圳南山']
  
  return names.map((name, i) => ({
    id: `SPACE-${i + 1}`,
    name,
    region: cities[i % cities.length],
    capacity: [50, 30, 80, 40, 60][i],
    currentUsage: randomBetween(10, 60),
    averageUtilization: randomBetween(65, 92),
    weeklyHours: randomBetween(40, 168)
  }))
}

export const generateSceneApplications = (): SceneApplication[] => {
  const scenes: Array<Omit<SceneApplication, 'id'>> = [
    { name: '汽车制造总装', category: 'manufacturing', progress: 95, robotCount: 328, testCases: 520, successRate: 98.5 },
    { name: '3C电子检测', category: 'inspection', progress: 88, robotCount: 256, testCases: 480, successRate: 96.2 },
    { name: '临床手术辅助', category: 'healthcare', progress: 72, robotCount: 89, testCases: 310, successRate: 94.8 },
    { name: '仓储物流分拣', category: 'logistics', progress: 91, robotCount: 412, testCases: 620, successRate: 97.3 },
    { name: '安防巡逻巡检', category: 'security', progress: 85, robotCount: 198, testCases: 390, successRate: 95.6 },
    { name: '农业采摘巡检', category: 'agriculture', progress: 68, robotCount: 76, testCases: 220, successRate: 93.1 },
    { name: '灾害应急救援', category: 'rescue', progress: 82, robotCount: 145, testCases: 380, successRate: 96.7 },
    { name: '教育科研实训', category: 'education', progress: 78, robotCount: 312, testCases: 290, successRate: 98.0 },
    { name: '商业服务接待', category: 'service', progress: 90, robotCount: 567, testCases: 510, successRate: 97.8 }
  ]
  return scenes.map((s, i) => ({ ...s, id: `SCENE-${i + 1}` }))
}

export const generateDomainDeployments = (): DomainDeployment[] => [
  { domain: 'industrial', name: '工业领域', count: 3280, growth: 28.5 },
  { domain: 'service', name: '服务领域', count: 4150, growth: 42.3 },
  { domain: 'special', name: '特种领域', count: 1570, growth: 35.7 }
]

export const generateOperationData = (range: 'week' | 'month'): OperationData[] => {
  const days = range === 'week' ? 7 : 30
  const data: OperationData[] = []
  let baseHours = 8000
  let baseTasks = 2500
  
  for (let i = days - 1; i >= 0; i--) {
    const variance = 0.9 + Math.random() * 0.2
    data.push({
      date: dayjs().subtract(i, 'day').format('MM-DD'),
      totalHours: Math.floor(baseHours * variance),
      totalTasks: Math.floor(baseTasks * variance),
      successRate: parseFloat((94 + Math.random() * 5).toFixed(1)),
      distanceKm: Math.floor((12000 + Math.random() * 3000) * variance)
    })
    baseHours *= (1 + (Math.random() - 0.4) * 0.03)
    baseTasks *= (1 + (Math.random() - 0.4) * 0.03)
  }
  return data
}

export const generateTrainingBases = (): TrainingBase[] => {
  const bases: Array<Omit<TrainingBase, 'id' | 'opened' | 'openDate'>> = [
    { name: '华北实训基地', province: '北京', city: '北京市', robotCount: 285, capacity: 500 },
    { name: '华东实训基地', province: '上海', city: '上海市', robotCount: 320, capacity: 600 },
    { name: '华南实训基地', province: '广东', city: '深圳市', robotCount: 268, capacity: 450 },
    { name: '西南实训基地', province: '四川', city: '成都市', robotCount: 198, capacity: 350 },
    { name: '华中实训基地', province: '湖北', city: '武汉市', robotCount: 175, capacity: 320 },
    { name: '西北实训基地', province: '陕西', city: '西安市', robotCount: 152, capacity: 280 },
    { name: '东北实训基地', province: '辽宁', city: '沈阳市', robotCount: 136, capacity: 250 },
    { name: '东南实训基地', province: '福建', city: '厦门市', robotCount: 112, capacity: 200 },
    { name: '中原实训基地', province: '河南', city: '郑州市', robotCount: 98, capacity: 180 },
    { name: '云滇实训基地', province: '云南', city: '昆明市', robotCount: 76, capacity: 150 },
    { name: '齐鲁实训基地', province: '山东', city: '青岛市', robotCount: 145, capacity: 260 },
    { name: '江南实训基地', province: '江苏', city: '南京市', robotCount: 189, capacity: 300 }
  ]
  
  return bases.map((b, i) => ({
    ...b,
    id: `BASE-${i + 1}`,
    opened: true,
    openDate: dayjs().subtract(randomBetween(30, 500), 'day').format('YYYY-MM-DD')
  })).sort((a, b) => b.robotCount - a.robotCount)
}

export const getOverallProgress = () => {
  const target = 10000
  const deployed = 3280 + 4150 + 1570
  return {
    target,
    deployed,
    percentage: parseFloat(((deployed / target) * 100).toFixed(1))
  }
}
