import type { ReactNode } from 'react'

import IconBase from './IconBase'

type EmptyStateProps = {
  icon?: string
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon = 'info', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <IconBase name={icon} size={28} className="text-gray-400" />
      <p className="font-semibold text-titre">{title}</p>
      {description !== undefined && (
        <p className="max-w-md text-sm text-texte-attenue">{description}</p>
      )}
      {action !== undefined && <div className="mt-2">{action}</div>}
    </div>
  )
}
