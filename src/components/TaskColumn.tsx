// TaskColumn.tsx — одна колонка со списком задач.

import type { Task } from '../types/api'
import TaskCard from './TaskCard'

interface Props {
  title: string
  tasks: Task[]
  actionLabel?: string
  onAction?: (task: Task) => void
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  footerLabel?: string
  onFooterClick?: () => void
}

export default function TaskColumn({
  title,
  tasks,
  actionLabel,
  onAction,
  onEdit,
  onDelete,
  footerLabel,
  onFooterClick,
}: Props) {
  return (
    <div className="column">
      <h3>{title} ({tasks.length})</h3>

      <ul>
        {tasks.map((t) => (
          <TaskCard
            key={t.guid}
            task={t}
            actionLabel={actionLabel}
            onAction={onAction ? () => onAction(t) : undefined}
            onEdit={onEdit ? () => onEdit(t) : undefined}
            onDelete={onDelete ? () => onDelete(t) : undefined}
          />
        ))}
      </ul>

      {footerLabel && onFooterClick && (
        <button className="column-footer-btn" onClick={onFooterClick}>
          {footerLabel}
        </button>
      )}
    </div>
  )
}