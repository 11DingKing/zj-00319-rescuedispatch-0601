import type { Robot, DisasterReport, Task, TaskUpdate } from '../types'

const API_BASE = '/api'

const request = async <T>(path: string, options?: RequestInit): Promise<T> => {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: '请求失败' }))
    throw new Error(err.error || `请求失败: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const robotApi = {
  list: () => request<Robot[]>('/robots'),
  get: (id: string) => request<Robot>(`/robots/${id}`),
  create: (data: Partial<Robot>) => request<Robot>('/robots', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: Partial<Robot>) => request<Robot>(`/robots/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  remove: (id: string) => request<Robot>(`/robots/${id}`, {
    method: 'DELETE'
  })
}

export const disasterApi = {
  list: () => request<DisasterReport[]>('/disasters'),
  get: (id: string) => request<DisasterReport>(`/disasters/${id}`),
  create: (data: Partial<DisasterReport>) => request<DisasterReport>('/disasters', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: Partial<DisasterReport>) => request<DisasterReport>(`/disasters/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  remove: (id: string) => request<DisasterReport>(`/disasters/${id}`, {
    method: 'DELETE'
  })
}

export const taskApi = {
  list: () => request<Task[]>('/tasks'),
  get: (id: string) => request<Task>(`/tasks/${id}`),
  create: (data: { disasterId: string; robotId: string; type?: string }) => request<Task>('/tasks', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  update: (id: string, data: Partial<Task>) => request<Task>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  addUpdate: (id: string, data: { content: string; type?: TaskUpdate['type']; progress?: number }) =>
    request<TaskUpdate>(`/tasks/${id}/updates`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  remove: (id: string) => request<Task>(`/tasks/${id}`, {
    method: 'DELETE'
  })
}

export const statsApi = {
  get: () => request<any>('/stats')
}
