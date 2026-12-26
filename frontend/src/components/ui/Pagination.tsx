import { Button } from './Button'

type PaginationProps = {
  page: number
  lastPage: number
  total: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, lastPage, total, onPageChange }: PaginationProps) {
  const pages = Math.max(lastPage, 1)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-bordure px-4 py-3 text-sm text-texte-attenue">
      <span>
        {total} élément{total > 1 ? 's' : ''} — page {page} sur {pages}
      </span>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon="chevron-left"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Précédent
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          Suivant
        </Button>
      </div>
    </div>
  )
}
