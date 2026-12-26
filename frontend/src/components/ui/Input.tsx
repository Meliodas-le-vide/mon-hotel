import type { InputHTMLAttributes } from 'react'

import { fieldControlClasses } from './fieldStyles'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
  describedBy?: string
}

export function Input({
  invalid = false,
  describedBy,
  className = '',
  type = 'text',
  ...rest
}: InputProps) {
  return (
    <input
      type={type}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy}
      className={`h-11 ${fieldControlClasses(invalid)} ${className}`.trim()}
      {...rest}
    />
  )
}
