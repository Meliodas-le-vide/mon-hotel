import type { SelectHTMLAttributes } from 'react'

import { fieldControlClasses } from './fieldStyles'

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  invalid?: boolean
  describedBy?: string
}

export function Select({
  invalid = false,
  describedBy,
  className = '',
  children,
  ...rest
}: SelectProps) {
  return (
    <select
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy}
      className={`h-11 ${fieldControlClasses(invalid)} ${className}`.trim()}
      {...rest}
    >
      {children}
    </select>
  )
}
