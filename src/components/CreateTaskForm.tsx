// CreateTaskForm.tsx — форма создания новой задачи.
// По умолчанию скрыта (видна только плавающая кнопка), открывается по клику.

import { useState } from 'react'
import type { FormEvent } from 'react'

export interface NewTaskData {
  materialType: string
  specificationName: string
  count: number
}

interface Props {
  onSubmit: (data: NewTaskData) => Promise<void> | void
}

export default function CreateTaskForm({ onSubmit }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const [materialType, setMaterialType] = useState('')
  const [specificationName, setSpecificationName] = useState('')
  const [count, setCount] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!materialType.trim() || !specificationName.trim() || !count.trim()) {
      alert('Заполните все поля')
      return
    }

    const countNum = Number(count)

    if (!Number.isFinite(countNum) || countNum <= 0) {
      alert('Количество должно быть положительным числом')
      return
    }

    try {
      setIsSubmitting(true)

      await onSubmit({
        materialType: materialType.trim(),
        specificationName: specificationName.trim(),
        count: countNum,
      })

      setMaterialType('')
      setSpecificationName('')
      setCount('')
      setIsOpen(false)
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : 'Ошибка создания задачи',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) {
    return (
      <div className="create-task-wrapper">
        <button
          className="open-create-btn"
          onClick={() => setIsOpen(true)}
        >
          + Создать задачу
        </button>
      </div>
    )
  }

  return (
    <form className="create-task-form" onSubmit={handleSubmit}>
      <h3>Создать задачу</h3>

      <div className="form-row">
        <label>
          Продукт
          <input
            type="text"
            value={materialType}
            onChange={(e) => setMaterialType(e.target.value)}
            placeholder="Например, Ванильное мороженое"
            disabled={isSubmitting}
          />
        </label>

        <label>
          Спецификация
          <input
            type="text"
            value={specificationName}
            onChange={(e) => setSpecificationName(e.target.value)}
            placeholder="Например, ГОСТ-1"
            disabled={isSubmitting}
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
            placeholder="10"
            disabled={isSubmitting}
          />
        </label>

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => setIsOpen(false)}
            disabled={isSubmitting}
          >
            Отмена
          </button>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создание...' : 'Создать'}
          </button>
        </div>
      </div>
    </form>
  )
}
