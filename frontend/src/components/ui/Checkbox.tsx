import type { InputHTMLAttributes, ReactNode } from 'react'

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: ReactNode
}

export function Checkbox({ label, className = '', ...rest }: CheckboxProps) {
  return (
    <label
      className={`inline-flex cursor-pointer items-start gap-2 text-sm text-texte ${className}`.trim()}
    >
      <input
        type="checkbox"
        className="mt-0.5 h-5 w-5 rounded border-bordure accent-primaire"
        {...rest}
      />
      {label !== undefined && <span>{label}</span>}
    </label>
  )
}
