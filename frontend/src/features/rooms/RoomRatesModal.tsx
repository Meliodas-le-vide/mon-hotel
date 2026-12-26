import { ModalBase } from '../../components/ui/ModalBase'
import type { RoomCategoryItem } from '../../services/api/rooms'
import { formatFcfa } from '../../utils/currency'

type RoomRatesModalProps = {
  open: boolean
  categories: RoomCategoryItem[]
  onClose: () => void
}

/** Grille tarifaire par catégorie (§5.3, DEC-015), consultable depuis le plan des chambres. */
export function RoomRatesModal({ open, categories, onClose }: RoomRatesModalProps) {
  return (
    <ModalBase
      open={open}
      onClose={onClose}
      title="Tarifs par catégorie"
      subtitle="Grille validée (§5.3) — montants en FCFA."
      size="lg"
    >
      <div className="space-y-6">
        {categories.map((category) => (
          <section key={category.code} aria-label={`Tarifs ${category.name}`}>
            <h3 className="mb-2 text-base font-semibold text-titre">{category.name}</h3>
            <dl className="grid gap-2 sm:grid-cols-2">
              {category.rates.map((rate) => (
                <div
                  key={rate.rate_type}
                  className="flex items-center justify-between gap-3 rounded-lg border border-bordure px-3 py-2 text-sm"
                >
                  <dt className="text-texte">{rate.label}</dt>
                  <dd className="font-semibold text-titre">{formatFcfa(rate.amount)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </ModalBase>
  )
}
