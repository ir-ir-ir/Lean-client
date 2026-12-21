// App.tsx — главный экран приложения.
// Пока данные тестовые (MOCK_TASKS), без запросов к бэкенду.

import { useState } from 'react'
import type { TasksResponse, Task } from './types/api'
import type { NewTaskData } from './components/CreateTaskForm'
import CreateTaskForm from './components/CreateTaskForm'
import TaskColumn from './components/TaskColumn'
import MaterialsView from './components/MaterialsView'
import './App.css'
import EditTaskForm, { type EditTaskData } from './components/EditTaskForm'


// Список пунктов. Пока захардкожен — потом заменим на запрос к API.
const WORKSHOPS = ['Пункт 1', 'Пункт 2', 'Пункт 3']

// Тестовые задачи для каждого пункта. Ключ — имя пункта.
const MOCK_TASKS = {
  'Пункт 1': {
    waiting: [
      { guid: 'a1', number: 'A-001', resultProduct: 'Ванильное мороженое', count: 5, state: 'FORMED', timestampFormation: 0, timestampStart: null, timestampDone: null },
      { guid: 'a2', number: 'A-002', resultProduct: 'Шоколадное мороженое', count: 12, state: 'FORMED', timestampFormation: 0, timestampStart: null, timestampDone: null },
    ],
    started: [
      { guid: 'b1', number: 'B-001', resultProduct: 'Клубничный сорбет', count: 3, state: 'STARTED', timestampFormation: 0, timestampStart: 0, timestampDone: null },
    ],
    done: [
      { guid: 'c1', number: 'C-001', resultProduct: 'Пломбир', count: 8, state: 'FINISHED', timestampFormation: 0, timestampStart: 0, timestampDone: 0 },
    ],
  },
  'Пункт 2': { waiting: [], started: [], done: [] },
  'Пункт 3': {
    waiting: [
      { guid: 'd1', number: 'D-001', resultProduct: 'Фруктовый лёд', count: 20, state: 'FORMED', timestampFormation: 0, timestampStart: null, timestampDone: null },
    ],
    started: [],
    done: [],
  },
} as Record<string, TasksResponse>

export default function App() {
  // selected — какой пункт сейчас выбран. По умолчанию первый из списка.
  const [selected, setSelected] = useState(WORKSHOPS[0])

  // Какая вкладка открыта: 'workshops' (пункты) или 'materials' (материалы)
  const [activeTab, setActiveTab] = useState<'workshops' | 'materials'>('workshops')

  // Задача, которую сейчас редактируем (null — форма закрыта)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Все задачи по пунктам — состояние, чтобы можно было добавлять/двигать
  const [tasksByWorkshop, setTasksByWorkshop] = useState(MOCK_TASKS)

  // Достаём задачи для выбранного пункта
  const tasks = tasksByWorkshop[selected] ?? { waiting: [], started: [], done: [] }

  // Создание новой задачи (в Waiting)
  function handleCreate(data: NewTaskData) {
    const newTask: Task = {
      guid: crypto.randomUUID(),
      number: `N-${Math.floor(Math.random() * 900 + 100)}`,
      resultProduct: data.materialType,
      count: data.count,
      state: 'FORMED',
      timestampFormation: Date.now(),
      timestampStart: null,
      timestampDone: null,
    }

    setTasksByWorkshop((prev) => {
      const current = prev[selected] ?? { waiting: [], started: [], done: [] }
      return {
        ...prev,
        [selected]: {
          ...current,
          waiting: [...current.waiting, newTask],
        },
      }
    })
  }

    // Удалить задачу (из любого списка)
    function handleDelete(task: Task) {
      if (!confirm(`Удалить задачу ${task.number}?`)) return
      setTasksByWorkshop((prev) => {
        const current = prev[selected]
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

  // Редактировать задачу
  // Открыть форму редактирования
  function handleEdit(task: Task) {
    setEditingTask(task)
  }

  // Сохранить изменения из формы редактирования
  function handleSaveEdit(data: EditTaskData) {
    if (!editingTask) return
    const guid = editingTask.guid
    setTasksByWorkshop((prev) => {
      const current = prev[selected]
      const update = (list: Task[]) =>
        list.map((t) =>
          t.guid === guid
            ? { ...t, resultProduct: data.resultProduct, count: data.count }
            : t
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

  // Start: Waiting → Started
  function handleStart(task: Task) {
    setTasksByWorkshop((prev) => {
      const current = prev[selected]
      return {
        ...prev,
        [selected]: {
          ...current,
          waiting: current.waiting.filter((t) => t.guid !== task.guid),
          started: [
            ...current.started,
            { ...task, state: 'STARTED', timestampStart: Date.now() },
          ],
        },
      }
    })
  }

  // Done: Started → Done
  function handleDone(task: Task) {
    setTasksByWorkshop((prev) => {
      const current = prev[selected]
      return {
        ...prev,
        [selected]: {
          ...current,
          started: current.started.filter((t) => t.guid !== task.guid),
          done: [
            ...current.done,
            { ...task, state: 'FINISHED', timestampDone: Date.now() },
          ],
        },
      }
    })
  }

  // Очистить весь Done-лист
  function handleClearDone() {
    if (!confirm('Удалить все выполненные задачи?')) return
    setTasksByWorkshop((prev) => {
      const current = prev[selected]
      return {
        ...prev,
        [selected]: {
          ...current,
          done: [],
        },
      }
    })
  }

  return (
    <div className="app">
      {/* Шапка: название приложения, вкладки и список пунктов */}
      <header className="app-header">
        <h1>Учёт производства</h1>

        {/* Вкладки: Пункты / Материалы */}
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

        {/* Селект пункта — виден на обеих вкладках */}
        <select value={selected} onChange={(e) => setSelected(e.target.value)}>
          {WORKSHOPS.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </header>

      {activeTab === 'workshops' ? (
        <>
          {/* Три колонки: Waiting, Started, Done */}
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
              footerLabel={tasks.done.length > 0 ? 'Очистить Done' : undefined}
              onFooterClick={handleClearDone}
            />
          </div>

          {/* Кнопка + форма создания задачи */}
          <CreateTaskForm onSubmit={handleCreate} />
        </>
      ) : (
        /* Вкладка «Материалы» для выбранного пункта */
        <MaterialsView workshopName={selected} />
      )}

      {/* Модальная форма редактирования — открывается поверх всего */}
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