import type { ReactNode } from 'react'

import { EmptyState } from './EmptyState'
import { Skeleton } from './Skeleton'

export type DataTableColumn<T> = {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  loading?: boolean
  empty?: ReactNode
}

/** Tableau de données (DESIGN.md §5.3) : chargement, état vide, défilement horizontal. */
export function DataTable<T>({ columns, rows, rowKey, loading = false, empty }: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <>{empty ?? <EmptyState title="Aucune donnée" description="Aucun élément à afficher." />}</>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-gray-50 text-xs tracking-wide text-gray-500 uppercase">
          <tr>
            {columns.map((colonne) => (
              <th
                key={colonne.key}
                scope="col"
                className={`px-4 py-3 font-semibold ${colonne.className ?? ''}`.trim()}
              >
                {colonne.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-t border-bordure-subtile hover:bg-gray-50">
              {columns.map((colonne) => (
                <td
                  key={colonne.key}
                  className={`px-4 py-3 align-middle ${colonne.className ?? ''}`.trim()}
                >
                  {colonne.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
