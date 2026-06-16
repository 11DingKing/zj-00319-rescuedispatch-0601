export type RobotSkill = 'search_rescue' | 'obstacle_breaking' | 'transport' | 'medical_aid' | 'detection' | 'communication'

export type RobotStatus = 'idle' | 'working' | 'charging' | 'maintenance' | 'offline'

export type DisasterType = 'earthquake' | 'fire' | 'flood' | 'typhoon' | 'landslide' | 'chemical_leak' | 'building_collapse'

export type TaskStatus = 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'

export interface Robot {
  id: string
  name: string
  model: string
  skills: RobotSkill[]
  status: RobotStatus
  batteryLevel: number
  location: {
    lat: number
    lng: number
    address: string
  }
  currentTaskId?: string
  deployDate: string
}

export interface DisasterReport {
  id: string
  type: DisasterType
  location: {
    lat: number
    lng: number
    address: string
    region: string
  }
  severity: 1 | 2 | 3 | 4 | 5
  reportTime: string
  casualties: {
    trapped: number
    injured: number
    safe: number
  }
  requiredSkills: RobotSkill[]
  gap: number
}

export interface Task {
  id: string
  disasterId: string
  robotId: string
  type: RobotSkill
  status: TaskStatus
  assignedAt: string
  startedAt?: string
  completedAt?: string
  progress: number
  updates: TaskUpdate[]
}

export interface TaskUpdate {
  id: string
  time: string
  content: string
  type: 'info' | 'success' | 'warning' | 'danger' | 'detection'
}

export interface TrainingSpace {
  id: string
  name: string
  region: string
  capacity: number
  currentUsage: number
  averageUtilization: number
  weeklyHours: number
}

export interface SceneApplication {
  id: string
  name: string
  category: 'manufacturing' | 'inspection' | 'healthcare' | 'logistics' | 'security' | 'agriculture' | 'rescue' | 'education' | 'service'
  progress: number
  robotCount: number
  testCases: number
  successRate: number
}

export interface DomainDeployment {
  domain: 'industrial' | 'service' | 'special'
  name: string
  count: number
  growth: number
}

export interface OperationData {
  date: string
  totalHours: number
  totalTasks: number
  successRate: number
  distanceKm: number
}

export interface TrainingBase {
  id: string
  name: string
  province: string
  city: string
  robotCount: number
  opened: boolean
  openDate: string
  capacity: number
}

export interface TimeRange {
  type: 'week' | 'month'
  label: string
}
