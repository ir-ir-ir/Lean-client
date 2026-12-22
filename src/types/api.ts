
// =====================================
// ЗАДАЧИ
// =====================================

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

// =====================================
// ПРОИЗВОДСТВЕННЫЕ ПУНКТЫ
// =====================================

export interface Workshop {
  name: string
  inputs: Record<string, string[]>
  outputs: Record<string, string[]>
  workPoolCapacity: number
  positionX: number
  positionY: number
}

// =====================================
// СПЕЦИФИКАЦИИ
// =====================================

export interface Component {
  materialType: string
  consumption: number
}

export interface Specification {
  name: string
  resultCount: number
  timeToFinish: number
  components: Component[]
}

export interface SupplySpecification {
  name: string
  unitSupplyCount: number
  timeToFinish: number
}

// =====================================
// ГОТОВЫЕ МАТЕРИАЛЫ
// =====================================

export interface Material {
  materialType: string
  unitsType: string
  count: number
  source: string
  remainStory: Record<string, number>
  inFlowStory: Record<string, number>
  outFlowStory: Record<string, number>
  mainSpecification: string
  specifications: Specification[]
  positionX: number
  positionY: number
  stats: unknown
}

// =====================================
// СЫРЬЁ
// =====================================

export interface RawMaterial {
  materialType: string
  unitsType: string
  count: number
  source: string
  remainStory: Record<string, number>
  inFlowStory: Record<string, number>
  outFlowStory: Record<string, number>
  mainSpecification: string
  specifications: SupplySpecification[]
  positionX: number
  positionY: number
  stats: unknown
}
