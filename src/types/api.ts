// types/api.ts — типы данных, которые приходят с бэкенда.
// Пока опишем только то, что нужно для визуала. Потом дополним.

export type TaskState = 'FORMED' | 'STARTED' | 'FINISHED'

export interface Task {
  guid: string
  number: string
  resultProduct: string
  count: number
  state: TaskState
  timestampFormation: number
  timestampStart: number | null
  timestampDone: number | null
}

export interface TasksResponse {
  waiting: Task[]
  started: Task[]
  done: Task[]
}

// ===== Материалы =====

export interface Specification {
  name: string
  resultCount: number
  timeToFinish: number
  components: unknown[] // не пригодится, оставим пустым
}

export interface Material {
  materialType: string
  unitsType: string
  count: number
  source: string
  mainSpecification: string
  specifications: Specification[]
  // Поля для графиков — не используем, но пусть будут в типе, раз приходят с бэкенда
  remainStory?: Record<string, number>
  inFlowStory?: Record<string, number>
  outFlowStory?: Record<string, number>
  positionX?: number
  positionY?: number
  stats?: unknown
}