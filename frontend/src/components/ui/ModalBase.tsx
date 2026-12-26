import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { IconButton } from './IconButton'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

type ModalBaseProps = {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  size?: ModalSize
  children: ReactNode
  footer?: ReactNode
}

const SIZES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

/**
 * Fenêtre modale (DESIGN.md §5.4) : portail, overlay, fermeture par Échap,
 * clic sur l'overlay ou bouton ; rôle `dialog` et focus dans la fenêtre.
 */
export function ModalBase({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}: ModalBaseProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    const overflowPrecedent = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    dialogRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflowPrecedent
    }
  }, [open, onClose])

  if (!open) {
    return null
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative max-h-[90vh] w-full overflow-hidden rounded-2xl border border-bordure bg-surface shadow-theme-xl outline-none ${SIZES[size]}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-bordure px-5 py-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-titre">
              {title}
            </h2>
            {subtitle !== undefined && (
              <p className="mt-0.5 text-xs text-texte-attenue">{subtitle}</p>
            )}
          </div>
          <IconButton
            icon="x"
            label="Fermer"
            onClick={onClose}
            className="h-9 w-9 border-transparent"
          />
        </header>

        <div className="max-h-[60vh] overflow-y-auto px-5 py-5">{children}</div>

        {footer !== undefined && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-bordure px-5 py-3">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  )
}
