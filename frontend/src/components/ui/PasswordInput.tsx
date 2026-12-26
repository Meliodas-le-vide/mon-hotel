import { useState } from 'react'
import type { InputHTMLAttributes } from 'react'

import IconBase from './IconBase'
import { Input } from './Input'

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  invalid?: boolean
  describedBy?: string
}

/** Champ mot de passe avec bouton afficher/masquer (DESIGN.md §5.2). */
export function PasswordInput({
  className = '',
  invalid = false,
  describedBy,
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input
        type={visible ? 'text' : 'password'}
        invalid={invalid}
        describedBy={describedBy}
        className={`pr-12 ${className}`.trim()}
        {...rest}
      />
      <button
        type="button"
        onClick={() => setVisible((valeur) => !valeur)}
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        title={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-texte-attenue hover:text-texte"
      >
        <IconBase name={visible ? 'eye-off' : 'eye'} size={18} />
      </button>
    </div>
  )
}
