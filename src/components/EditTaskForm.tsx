// EditTaskForm.tsx — модальная форма редактирования задачи.
// Похожа на CreateTaskForm, но открывается «снаружи» и предзаполнена данными задачи.

import { useState } from 'react'
import type { Task } from '../types/api'

export interface EditTaskData {
  resultProduct: string
  count: number
}

interface Props {
  task: Task
  onSave: (data: EditTaskData) => void
  onCancel: () => void
}

export default function EditTaskForm({ task, onSave, onCancel }: Props) {
  // Поля сразу заполнены текущими значениями задачи
  const [resultProduct, setResultProduct] = useState(task.resultProduct)
  const [count, setCount] = useState(String(task.count))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!resultProduct.trim() || !count.trim()) {
      alert('Заполните все поля')
      return
    }

    const countNum = Number(count)
    if (Number.isNaN(countNum) || countNum <= 0) {
      alert('Количество должно быть положительным числом')
      return
    }

    onSave({
      resultProduct: resultProduct.trim(),
      count: countNum,
    })
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form
        className="create-task-form"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3>Редактировать задачу</h3>

        <div className="form-row">
          <label>
            Продукт
            <input
              type="text"
              value={resultProduct}
              onChange={(e) => setResultProduct(e.target.value)}
            />
          </label>

          <label>
            Количество
            <input
              type="number"
              min="0"
              step="any"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancel}
            >
              Отмена
            </button>
            <button type="submit">Сохранить</button>
          </div>
        </div>
      </form>
    </div>
  )
}