// MaterialsView.tsx — вкладка «Материалы»: показывает остатки для выбранного пункта.
// Ячейки таблицы можно редактировать (клик → input), строки можно удалять.

import { useState } from 'react'

interface MaterialRow {
  id: string
  materialType: string
  unitsType: string
  count: number
  source: string
  mainSpecification: string
}

// Тестовые материалы, сгруппированные по пунктам
const MOCK_MATERIALS: Record<string, MaterialRow[]> = {
  'Пункт 1': [
    { id: 'm1', materialType: 'Молоко', unitsType: 'л', count: 120, source: 'Пункт 1', mainSpecification: 'ГОСТ-Молоко' },
    { id: 'm2', materialType: 'Сливки', unitsType: 'л', count: 45.5, source: 'Пункт 1', mainSpecification: 'ГОСТ-Сливки' },
    { id: 'm3', materialType: 'Ваниль', unitsType: 'кг', count: 3.2, source: 'Пункт 1', mainSpecification: 'ГОСТ-Ваниль' },
  ],
  'Пункт 2': [
    { id: 'm4', materialType: 'Сахар', unitsType: 'кг', count: 80, source: 'Пункт 2', mainSpecification: 'ГОСТ-Сахар' },
    { id: 'm5', materialType: 'Какао', unitsType: 'кг', count: 15, source: 'Пункт 2', mainSpecification: 'ГОСТ-Какао' },
  ],
  'Пункт 3': [
    { id: 'm6', materialType: 'Стаканчики', unitsType: 'шт.', count: 500, source: 'Пункт 3', mainSpecification: 'ГОСТ-Упаковка' },
    { id: 'm7', materialType: 'Крышки', unitsType: 'шт.', count: 480, source: 'Пункт 3', mainSpecification: 'ГОСТ-Упаковка' },
  ],
}

interface Props {
  workshopName: string
}

// Поля, которые можно редактировать (кроме id)
type EditableField = 'materialType' | 'unitsType' | 'count' | 'source' | 'mainSpecification'

export default function MaterialsView({ workshopName }: Props) {
  // Все материалы по пунктам — состояние, чтобы можно было менять/удалять
  const [materialsByWorkshop, setMaterialsByWorkshop] = useState(MOCK_MATERIALS)

  // Ячейка, которая сейчас редактируется: { rowId, field } или null
  const [editing, setEditing] = useState<{ rowId: string; field: EditableField } | null>(null)

  // Промежуточное значение в input
  const [draft, setDraft] = useState('')

  const materials = materialsByWorkshop[workshopName] ?? []

  // Начать редактирование ячейки
  function startEdit(row: MaterialRow, field: EditableField) {
    setEditing({ rowId: row.id, field })
    setDraft(String(row[field]))
  }

  // Сохранить изменение
  function commitEdit() {
    if (!editing) return
    const { rowId, field } = editing

    setMaterialsByWorkshop((prev) => {
      const list = prev[workshopName] ?? []
      const updated = list.map((row) => {
        if (row.id !== rowId) return row
        if (field === 'count') {
          const num = Number(draft)
          if (Number.isNaN(num) || num < 0) return row // некорректное — не меняем
          return { ...row, count: num }
        }
        return { ...row, [field]: draft }
      })
      return { ...prev, [workshopName]: updated }
    })

    setEditing(null)
    setDraft('')
  }

  // Отменить редактирование
  function cancelEdit() {
    setEditing(null)
    setDraft('')
  }

  // Удалить строку
  function handleDelete(row: MaterialRow) {
    if (!confirm(`Удалить «${row.materialType}» из списка материалов?`)) return
    setMaterialsByWorkshop((prev) => {
      const list = prev[workshopName] ?? []
      return {
        ...prev,
        [workshopName]: list.filter((r) => r.id !== row.id),
      }
    })
  }

  // Рендер одной ячейки: либо input (если редактируется), либо текст
  function renderCell(row: MaterialRow, field: EditableField, className?: string) {
    const isEditing = editing?.rowId === row.id && editing?.field === field

    if (isEditing) {
      return (
        <td className={className}>
          <input
            className="cell-input"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit()
              if (e.key === 'Escape') cancelEdit()
            }}
            type={field === 'count' ? 'number' : 'text'}
            step={field === 'count' ? 'any' : undefined}
          />
        </td>
      )
    }

    return (
      <td
        className={className}
        onClick={() => startEdit(row, field)}
        title="Нажмите, чтобы редактировать"
        style={{ cursor: 'pointer' }}
      >
        {row[field]}
      </td>
    )
  }

  return (
    <div className="materials">
      <h2>Остатки материалов — {workshopName}</h2>

      {materials.length === 0 ? (
        <p className="status">Нет материалов для этого пункта</p>
      ) : (
        <table className="materials-table">
          <thead>
            <tr>
              <th>Материал</th>
              <th>Остаток</th>
              <th>Ед. изм.</th>
              <th>Источник</th>
              <th>Спецификация</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => (
              <tr key={m.id}>
                {renderCell(m, 'materialType')}
                {renderCell(m, 'count', 'num')}
                {renderCell(m, 'unitsType')}
                {renderCell(m, 'source')}
                {renderCell(m, 'mainSpecification')}
                <td className="delete-cell">
                  <button
                    className="delete-row-btn"
                    onClick={() => handleDelete(m)}
                    title="Удалить запись"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}