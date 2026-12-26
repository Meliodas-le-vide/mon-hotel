import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  subtitle?: string
  actions?: ReactNode
}

/** En-tête d'écran : titre, sous-titre optionnel et zone d'actions (DESIGN.md §5.3). */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-titre md:text-3xl">{title}</h1>
        {subtitle !== undefined && <p className="mt-1 text-sm text-texte-attenue">{subtitle}</p>}
      </div>
      {actions !== undefined && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
