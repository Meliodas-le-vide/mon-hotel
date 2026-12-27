import type { TextareaHTMLAttributes } from 'react'

import { fieldControlClasses } from './fieldStyles'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean
  describedBy?: string
}

/** Zone de texte (DESIGN.md §5.2), même apparence que `Input`. */
export function Textarea({
  invalid = false,
  describedBy,
  className = '',
  rows = 3,
  ...rest
}: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy}
      className={`${fieldControlClasses(invalid)} min-h-[88px] py-2 ${className}`.trim()}
      {...rest}
    />
  )
}
