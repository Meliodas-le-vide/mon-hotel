import type { ButtonHTMLAttributes } from 'react'

import IconBase from './IconBase'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: string
  /** Libellé accessible obligatoire (aria-label + infobulle). */
  label: string
  iconSize?: number
}

export function IconButton({
  icon,
  label,
  iconSize = 20,
  className = '',
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-bordure bg-surface text-texte-attenue transition-colors hover:bg-gray-50 ${className}`.trim()}
      {...rest}
    >
      <IconBase name={icon} size={iconSize} />
    </button>
  )
}
