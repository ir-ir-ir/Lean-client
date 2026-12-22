
import { useEffect, useState } from 'react'

import type { TasksResponse, Task, Workshop } from './types/api'
import type { NewTaskData } from './components/CreateTaskForm'
import CreateTaskForm from './components/CreateTaskForm'
import TaskColumn from './components/TaskColumn'
import MaterialsView from './components/MaterialsView'
import EditTaskForm, { type EditTaskData } from './components/EditTaskForm'

import { api } from './api/client'

import './App.css'

const EMPTY_TASKS: TasksResponse = {
  waiting: [],
  started: [],
  done: [],
}

export default function App() {
  // Производственные пункты, полученные с сервера
  const [workshops, setWorkshops] = useState<Workshop[]>([])

  // Выбранный производственный пункт
  const [selected, setSelected] = useState('')

  // Активная вкладка
  const [activeTab, setActiveTab] = useState<'workshops' | 'materials'>('workshops')

  // Задача, которую редактируем
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Задачи по производственным пунктам
  const [tasksByWorkshop, setTasksByWorkshop] = useState<
    Record<string, TasksResponse>
  >({})

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const tasks = tasksByWorkshop[selected] ?? EMPTY_TASKS

  // =====================================
  // ЗАГРУЗКА ПРОИЗВОДСТВЕННЫХ ПУНКТОВ
  // =====================================

  useEffect(() => {
    async function loadWorkshops() {
      try {
        setError('')

        const data = await api.getWorkshops() as Workshop[]

        setWorkshops(data)

        if (data.length > 0) {
          setSelected(data[0].name)
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Ошибка загрузки производственных пунктов',
        )
      }
    }

    loadWorkshops()
  }, [])

  // =====================================
  // ЗАГРУЗКА ЗАДАЧ
  // =====================================

  async function loadTasks(workshopName: string) {
    if (!workshopName) return

    try {
      setLoading(true)
      setError('')

      const data = await api.getTasks(workshopName) as TasksResponse

      setTasksByWorkshop((prev) => ({
        ...prev,
        [workshopName]: data,
      }))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка загрузки задач',
      )
    } finally {
      setLoading(false)
    }
  }

  // Загружаем задачи при выборе другого пункта
  useEffect(() => {
    if (selected) {
      loadTasks(selected)
    }
  }, [selected])

  // =====================================
  // СОЗДАНИЕ ЗАДАЧИ
  // =====================================

  async function handleCreate(data: NewTaskData) {
    try {
      setError('')

      await api.createTask(selected, data)

      await loadTasks(selected)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка создания задачи',
      )

      throw err
    }
  }

  // =====================================
  // УДАЛЕНИЕ ЗАДАЧИ (ПОКА ЛОКАЛЬНО)
  // =====================================

  function handleDelete(task: Task) {
    if (!confirm(`Удалить задачу ${task.number}?`)) return

    setTasksByWorkshop((prev) => {
      const current = prev[selected] ?? EMPTY_TASKS

      return {
        ...prev,
        [selected]: {
          waiting: current.waiting.filter((t) => t.guid !== task.guid),
          started: current.started.filter((t) => t.guid !== task.guid),
          done: current.done.filter((t) => t.guid !== task.guid),
        },
      }
    })
  }

  // =====================================
  // РЕДАКТИРОВАНИЕ ЗАДАЧИ (ПОКА ЛОКАЛЬНО)
  // =====================================

  function handleEdit(task: Task) {
    setEditingTask(task)
  }

  function handleSaveEdit(data: EditTaskData) {
    if (!editingTask) return

    const guid = editingTask.guid

    setTasksByWorkshop((prev) => {
      const current = prev[selected] ?? EMPTY_TASKS

      const update = (list: Task[]) =>
        list.map((t) =>
          t.guid === guid
            ? {
                ...t,
                resultProduct: data.resultProduct,
                count: data.count,
              }
            : t,
        )

      return {
        ...prev,
        [selected]: {
          waiting: update(current.waiting),
          started: update(current.started),
          done: update(current.done),
        },
      }
    })

    setEditingTask(null)
  }

  // =====================================
  // ЗАПУСК ЗАДАЧИ ЧЕРЕЗ API
  // =====================================

  async function handleStart(task: Task) {
    try {
      setError('')

      await api.startTask(selected, task.guid)

      await loadTasks(selected)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка запуска задачи',
      )
    }
  }

  // =====================================
  // ЗАВЕРШЕНИЕ ЗАДАЧИ ЧЕРЕЗ API
  // =====================================

  async function handleDone(task: Task) {
    try {
      setError('')

      await api.finishTask(selected, task.guid)

      await loadTasks(selected)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка завершения задачи',
      )
    }
  }

  // =====================================
  // ОЧИСТКА DONE ЧЕРЕЗ API
  // =====================================

  async function handleClearDone() {
    if (!confirm('Удалить все выполненные задачи?')) return

    try {
      setError('')

      await api.clearDoneTasks(selected)

      await loadTasks(selected)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ошибка очистки выполненных задач',
      )
    }
  }

  // =====================================
  // ОТОБРАЖЕНИЕ ИНТЕРФЕЙСА
  // =====================================

  return (
    <div className="app">
      <header className="app-header">
        <h1>Учёт производства</h1>

        <div className="tabs">
          <button
            className={activeTab === 'workshops' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('workshops')}
          >
            Пункты
          </button>

          <button
            className={activeTab === 'materials' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('materials')}
          >
            Материалы
          </button>
        </div>

        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          disabled={workshops.length === 0}
        >
          {workshops.map((workshop) => (
            <option key={workshop.name} value={workshop.name}>
              {workshop.name}
            </option>
          ))}
        </select>
      </header>

      {error && (
        <div className="status error">
          Ошибка: {error}
        </div>
      )}

      {workshops.length === 0 && !error && (
        <p className="status">
          Загрузка производственных пунктов...
        </p>
      )}

      {selected && activeTab === 'workshops' && (
        <>
          {loading ? (
            <p className="status">Загрузка задач...</p>
          ) : (
            <div className="columns">
              <TaskColumn
                title="Waiting"
                tasks={tasks.waiting}
                actionLabel="Start"
                onAction={handleStart}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />

              <TaskColumn
                title="Started"
                tasks={tasks.started}
                actionLabel="Done"
                onAction={handleDone}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />

              <TaskColumn
                title="Done"
                tasks={tasks.done}
                onEdit={handleEdit}
                onDelete={handleDelete}
                footerLabel={
                  tasks.done.length > 0
                    ? 'Очистить Done'
                    : undefined
                }
                onFooterClick={handleClearDone}
              />
            </div>
          )}

          <CreateTaskForm onSubmit={handleCreate} />
        </>
      )}

      {selected && activeTab === 'materials' && (
        <MaterialsView workshopName={selected} />
      )}

      {editingTask && (
        <EditTaskForm
          task={editingTask}
          onSave={handleSaveEdit}
          onCancel={() => setEditingTask(null)}
        />
      )}
    </div>
  )
}
