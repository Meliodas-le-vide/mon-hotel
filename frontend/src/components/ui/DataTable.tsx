import type { ReactNode } from 'react'

import { EmptyState } from './EmptyState'
import { Skeleton } from './Skeleton'

export type DataTableColumn<T> = {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
  /** Colle la colonne au bord droit du conteneur défilant (actions sur téléphone). */
  stickyRight?: boolean
}

type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  loading?: boolean
  empty?: ReactNode
  /** Largeur minimale du tableau ; `null` laisse le tableau s'adapter au conteneur. */
  minWidth?: string | null
}

/**
 * Tableau de données (DESIGN.md §5.3) : chargement, état vide, défilement
 * horizontal si nécessaire et colonne d'actions collante à droite (DEC-023).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  empty,
  minWidth = '640px',
}: DataTableProps<T>) {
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
      <table
        className="w-full text-left text-sm"
        style={minWidth === null ? undefined : { minWidth }}
      >
        <thead className="bg-gray-50 text-xs tracking-wide text-gray-500 uppercase">
          <tr>
            {columns.map((colonne) => (
              <th
                key={colonne.key}
                scope="col"
                className={`px-4 py-3 font-semibold ${
                  colonne.stickyRight === true
                    ? 'sticky right-0 z-10 border-l border-bordure-subtile bg-gray-50'
                    : ''
                } ${colonne.className ?? ''}`
                  .replace(/\s+/g, ' ')
                  .trim()}
              >
                {colonne.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              className="group border-t border-bordure-subtile hover:bg-gray-50"
            >
              {columns.map((colonne) => (
                <td
                  key={colonne.key}
                  className={`px-4 py-3 align-middle ${
                    colonne.stickyRight === true
                      ? 'sticky right-0 z-10 border-l border-bordure-subtile bg-surface group-hover:bg-gray-50'
                      : ''
                  } ${colonne.className ?? ''}`
                    .replace(/\s+/g, ' ')
                    .trim()}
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
