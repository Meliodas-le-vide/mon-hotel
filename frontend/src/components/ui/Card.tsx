import type { HTMLAttributes } from 'react'

/** Carte de contenu (DESIGN.md §5.3). */
export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-bordure bg-surface p-5 shadow-theme-sm md:p-6 ${className}`.trim()}
      {...rest}
    />
  )
}
