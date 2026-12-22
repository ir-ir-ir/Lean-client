// MaterialsView.tsx — вкладка «Материалы»: показывает остатки для выбранного пункта.
// Ячейки таблицы можно редактировать (клик → input), строки можно удалять.


import { useEffect, useRef, useState } from 'react'

import { api } from '../api/client'
import type { Material, RawMaterial, Workshop } from '../types/api'

interface MaterialRow {
  id: string
  materialType: string
  unitsType: string
  count: number
  source: string
  mainSpecification: string
}

interface Props {
  workshopName: string
}

type EditableField =
  | 'materialType'
  | 'unitsType'
  | 'count'
  | 'source'
  | 'mainSpecification'

export default function MaterialsView({ workshopName }: Props) {
  // Данные хранятся отдельно для каждого пункта
  const [materialsByWorkshop, setMaterialsByWorkshop] = useState<
    Record<string, MaterialRow[]>
  >({})

  // Запоминаем пункты, данные которых уже загрузили
  const loadedWorkshops = useRef(new Set<string>())

  const [editing, setEditing] = useState<{
    rowId: string
    field: EditableField
  } | null>(null)

  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const materials = materialsByWorkshop[workshopName] ?? []

  // =====================================
  // ЗАГРУЗКА МАТЕРИАЛОВ ИЗ API
  // =====================================

  useEffect(() => {
    let cancelled = false

    async function loadMaterials() {
      if (!workshopName) return

      // Если данные уже загружены, не перезаписываем локальные изменения
      if (loadedWorkshops.current.has(workshopName)) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError('')

        // Получаем данные о пункте, материалах и сырье
        const [workshop, allMaterials, allRawMaterials] =
          await Promise.all([
            api.getWorkshop(workshopName),
            api.getMaterials(),
            api.getRawMaterials(),
          ]) as [Workshop, Material[], RawMaterial[]]

        // Имена материалов, которые поступают в этот пункт
        const inputNames = new Set(
          Object.values(workshop.inputs ?? {}).flat(),
        )

        // Готовая продукция, произведённая этим пунктом,
        // и готовые материалы, которые он получает от других пунктов
        const materialRows: MaterialRow[] = allMaterials
          .filter(
            (material) =>
              material.source === workshopName ||
              inputNames.has(material.materialType),
          )
          .map((material) => ({
            id: `material:${material.materialType}`,
            materialType: material.materialType,
            unitsType: material.unitsType,
            count: material.count,
            source: material.source,
            mainSpecification: material.mainSpecification,
          }))

        // Сырьё, которое используется выбранным пунктом
        const rawMaterialRows: MaterialRow[] = allRawMaterials
          .filter((material) =>
            inputNames.has(material.materialType),
          )
          .map((material) => ({
            id: `raw:${material.materialType}`,
            materialType: material.materialType,
            unitsType: material.unitsType,
            count: material.count,
            source: material.source,
            mainSpecification: material.mainSpecification,
          }))

        if (!cancelled) {
          setMaterialsByWorkshop((prev) => ({
            ...prev,
            [workshopName]: [
              ...materialRows,
              ...rawMaterialRows,
            ],
          }))

          loadedWorkshops.current.add(workshopName)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Ошибка загрузки материалов',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadMaterials()

    return () => {
      cancelled = true
    }
  }, [workshopName])

  // =====================================
  // РЕДАКТИРОВАНИЕ ЯЧЕЕК
  // =====================================

  function startEdit(row: MaterialRow, field: EditableField) {
    setEditing({ rowId: row.id, field })
    setDraft(String(row[field]))
  }

  function commitEdit() {
    if (!editing) return

    const { rowId, field } = editing

    setMaterialsByWorkshop((prev) => {
      const list = prev[workshopName] ?? []

      const updated = list.map((row) => {
        if (row.id !== rowId) return row

        if (field === 'count') {
          const num = Number(draft)

          if (Number.isNaN(num) || num < 0) return row

          return { ...row, count: num }
        }

        return { ...row, [field]: draft }
      })

      return {
        ...prev,
        [workshopName]: updated,
      }
    })

    setEditing(null)
    setDraft('')
  }

  function cancelEdit() {
    setEditing(null)
    setDraft('')
  }

  // =====================================
  // УДАЛЕНИЕ СТРОК
  // =====================================

  function handleDelete(row: MaterialRow) {
    if (
      !confirm(
        `Удалить «${row.materialType}» из списка материалов?`,
      )
    ) {
      return
    }

    setMaterialsByWorkshop((prev) => {
      const list = prev[workshopName] ?? []

      return {
        ...prev,
        [workshopName]: list.filter(
          (item) => item.id !== row.id,
        ),
      }
    })
  }

  // =====================================
  // ОТОБРАЖЕНИЕ ЯЧЕЕК
  // =====================================

  function renderCell(
    row: MaterialRow,
    field: EditableField,
    className?: string,
  ) {
    const isEditing =
      editing?.rowId === row.id &&
      editing?.field === field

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

  // =====================================
  // ИНТЕРФЕЙС
  // =====================================

  if (loading) {
    return <p className="status">Загрузка материалов...</p>
  }

  if (error) {
    return (
      <p className="status error">
        Ошибка: {error}
      </p>
    )
  }

  return (
    <div className="materials">
      <h2>Остатки материалов — {workshopName}</h2>

      {materials.length === 0 ? (
        <p className="status">
          Нет материалов для этого пункта
        </p>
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
