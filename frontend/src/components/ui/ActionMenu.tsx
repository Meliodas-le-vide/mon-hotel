import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'

import IconBase from './IconBase'

export type ActionMenuItem = {
  key: string
  label: string
  icon?: string
  tone?: 'default' | 'danger'
  onSelect: () => void
}

type ActionMenuProps = {
  /** Libellé accessible du bouton déclencheur, repris en infobulle. */
  label: string
  items: ActionMenuItem[]
}

const MENU_WIDTH = 208
const MENU_PADDING = 8
const ITEM_HEIGHT = 44
const VIEWPORT_MARGIN = 8

type MenuPosition = { top: number; left: number }

function computePosition(trigger: HTMLButtonElement, itemCount: number): MenuPosition {
  const rect = trigger.getBoundingClientRect()
  const height = itemCount * ITEM_HEIGHT + MENU_PADDING
  const spaceBelow = window.innerHeight - rect.bottom
  const openUp = spaceBelow < height + VIEWPORT_MARGIN && rect.top > height + VIEWPORT_MARGIN
  const left = Math.max(
    VIEWPORT_MARGIN,
    Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN),
  )
  const top = openUp ? rect.top - height - VIEWPORT_MARGIN : rect.bottom + VIEWPORT_MARGIN

  return { top, left }
}

/**
 * Menu d'actions « … » (DEC-023) : bouton 44×44 px avec infobulle, menu rendu
 * dans un portail pour ne pas être rogné par les conteneurs défilants des
 * tableaux ; fermeture au clic extérieur, par Échap ou après le choix d'une
 * action, navigation aux flèches haut/bas.
 */
export function ActionMenu({ label, items }: ActionMenuProps) {
  const menuId = useId()
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<MenuPosition>({ top: 0, left: 0 })

  const updatePosition = useCallback(() => {
    if (triggerRef.current !== null) {
      setPosition(computePosition(triggerRef.current, items.length))
    }
  }, [items.length])

  useEffect(() => {
    if (!open) {
      return
    }

    updatePosition()
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        triggerRef.current?.contains(target) === true ||
        menuRef.current?.contains(target) === true
      ) {
        return
      }
      setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)

    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [open, updatePosition])

  const focusItem = (index: number) => {
    const nodes = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')
    if (nodes === undefined || nodes.length === 0) {
      return
    }
    nodes[(index + nodes.length) % nodes.length]?.focus()
  }

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const nodes = [
      ...(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
    ]
    const current = nodes.indexOf(document.activeElement as HTMLButtonElement)

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusItem(current + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusItem(current - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusItem(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusItem(nodes.length - 1)
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-texte-attenue transition-colors hover:bg-gray-100 hover:text-titre"
      >
        <IconBase name="more-horizontal" size={20} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={label}
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              width: MENU_WIDTH,
            }}
            onKeyDown={handleMenuKeyDown}
            className="z-[70] rounded-xl border border-bordure bg-surface p-1 shadow-theme-lg"
          >
            {items.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                autoFocus={index === 0}
                onClick={() => {
                  setOpen(false)
                  item.onSelect()
                }}
                className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-gray-50 ${
                  item.tone === 'danger' ? 'text-error-600 dark:text-error-700' : 'text-texte'
                }`.trim()}
              >
                {item.icon !== undefined && <IconBase name={item.icon} size={16} />}
                {item.label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
