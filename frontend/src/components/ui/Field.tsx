import type { ReactNode } from 'react'

type FieldProps = {
  label: string
  htmlFor: string
  error?: string | null
  hint?: string
  required?: boolean
  children: ReactNode
}

/** Libellé + contrôle + aide + erreur reliés par ARIA (DESIGN.md §5.2). */
export function Field({
  label,
  htmlFor,
  error = null,
  hint,
  required = false,
  children,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-sm font-medium text-titre">
        {label}
        {required && (
          <span className="text-error-600 dark:text-error-700" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint !== undefined && <p className="text-xs text-texte-attenue">{hint}</p>}
      {error !== null && error !== '' && (
        <p id={`${htmlFor}-error`} className="text-sm text-error-600 dark:text-error-700">
          {error}
        </p>
      )}
    </div>
  )
}
