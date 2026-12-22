const API_URL = '/api'

// Универсальная функция для отправки запросов
async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()

  let data: unknown = null

  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }

  if (!response.ok) {
    throw new Error(
      typeof data === 'string' && data
        ? data
        : `Ошибка сервера: ${response.status}`,
    )
  }

  return data as T
}

export const api = {
  // =====================================
  // ПРОИЗВОДСТВЕННЫЕ ПУНКТЫ
  // =====================================

  // Получение списка производственных пунктов
  getWorkshops: () =>
    request<unknown[]>('GET', '/workshops'),

  // Получение информации о конкретном пункте
  getWorkshop: (name: string) =>
    request<unknown>(
      'GET',
      `/workshops/${encodeURIComponent(name)}`,
    ),

  // Обновление названия производственного пункта
  updateWorkshop: (
    oldName: string,
    data: {
      name: string
      workPoolCapacity: number
      positionX: number
      positionY: number
    },
  ) =>
    request<unknown>(
      'POST',
      `/workshops/${encodeURIComponent(oldName)}`,
      data,
    ),

  // =====================================
  // ЗАДАЧИ
  // =====================================

  // Получение всех задач выбранного пункта
  getTasks: (name: string) =>
    request<unknown>(
      'GET',
      `/workshops/${encodeURIComponent(name)}/tasks`,
    ),

  // Создание новой задачи
  createTask: (
    name: string,
    data: {
      materialType: string
      specificationName: string
      count: number
    },
  ) =>
    request<unknown>(
      'POST',
      `/workshops/${encodeURIComponent(name)}/tasks`,
      data,
    ),

  // Запуск задачи
  startTask: (name: string, guid: string) =>
    request<unknown>(
      'POST',
      `/workshops/${encodeURIComponent(name)}/tasks/${encodeURIComponent(guid)}/start`,
    ),

  // Завершение задачи
  finishTask: (name: string, guid: string) =>
    request<unknown>(
      'POST',
      `/workshops/${encodeURIComponent(name)}/tasks/${encodeURIComponent(guid)}/done`,
    ),

  // Очистка выполненных задач
  clearDoneTasks: (name: string) =>
    request<unknown>(
      'DELETE',
      `/workshops/${encodeURIComponent(name)}/done-tasks`,
    ),

  // =====================================
  // МАТЕРИАЛЫ
  // =====================================

  // Получение списка готовых материалов
  getMaterials: () =>
    request<unknown[]>('GET', '/materials'),

  // Получение списка сырья
  getRawMaterials: () =>
    request<unknown[]>('GET', '/materials/raw'),

  // Получение конкретного материала
  getMaterial: (name: string) =>
    request<unknown>(
      'GET',
      `/materials/${encodeURIComponent(name)}`,
    ),

  // Получение конкретного вида сырья
  getRawMaterial: (name: string) =>
    request<unknown>(
      'GET',
      `/materials/raw/${encodeURIComponent(name)}`,
    ),
}

