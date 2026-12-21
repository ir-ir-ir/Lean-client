// TaskCard.tsx — карточка одной задачи.
// Содержит меню «три точки» с действиями: редактировать / удалить.

import { useEffect, useRef, useState } from 'react'
import type { Task } from '../types/api'

interface Props {
  task: Task
  actionLabel?: string
  onAction?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export default function TaskCard({
  task,
  actionLabel,
  onAction,
  onEdit,
  onDelete,
}: Props) {
  // Открыто ли меню «три точки»
  const [menuOpen, setMenuOpen] = useState(false)

  // Ссылка на контейнер меню — чтобы отслеживать клик вне него
  const menuRef = useRef<HTMLDivElement>(null)

  // Закрывать меню при клике вне карточки
  useEffect(() => {
    if (!menuOpen) return

    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  return (
    <li className="task-card">
      {/* Верхняя строка: номер + три точки */}
      <div className="task-header">
        <span className="task-number">{task.number}</span>

        {(onEdit || onDelete) && (
          <div className="task-menu" ref={menuRef}>
            <button
              className="task-menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              title="Действия"
            >
              ⋮
            </button>

            {menuOpen && (
              <div className="task-menu-dropdown">
                {onEdit && (
                  <button
                    className="task-menu-item"
                    onClick={() => {
                      setMenuOpen(false)
                      onEdit()
                    }}
                  >
                    Редактировать задачу
                  </button>
                )}
                {onDelete && (
                  <button
                    className="task-menu-item task-menu-item-danger"
                    onClick={() => {
                      setMenuOpen(false)
                      onDelete()
                    }}
                  >
                    Удалить задачу
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="task-product">{task.resultProduct}</div>
      <div className="task-count">{task.count} шт.</div>

      {actionLabel && onAction && (
        <button className="task-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </li>
  )
}