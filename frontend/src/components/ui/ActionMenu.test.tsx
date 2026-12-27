import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ActionMenu } from './ActionMenu'

describe('ActionMenu', () => {
  it('ouvre le menu « … » avec infobulle et déclenche l’action choisie', async () => {
    const onEdit = vi.fn()

    render(
      <ActionMenu
        label="Actions du compte awa"
        items={[
          { key: 'edit', label: 'Modifier', icon: 'edit', onSelect: onEdit },
          {
            key: 'deactivate',
            label: 'Désactiver le compte',
            icon: 'user-x',
            tone: 'danger',
            onSelect: vi.fn(),
          },
        ]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Actions du compte awa' })
    expect(trigger).toHaveAttribute('title', 'Actions du compte awa')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menu', { name: 'Actions du compte awa' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('menuitem', { name: 'Modifier' }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('se ferme avec Échap et rend le focus au bouton déclencheur', async () => {
    render(
      <ActionMenu
        label="Actions du compte awa"
        items={[{ key: 'edit', label: 'Modifier', onSelect: vi.fn() }]}
      />,
    )

    const trigger = screen.getByRole('button', { name: 'Actions du compte awa' })
    await userEvent.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('navigue aux flèches et se ferme au clic extérieur', async () => {
    render(
      <ActionMenu
        label="Actions du compte awa"
        items={[
          { key: 'edit', label: 'Modifier', onSelect: vi.fn() },
          { key: 'reset', label: 'Réinitialiser le mot de passe', onSelect: vi.fn() },
        ]}
      />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Actions du compte awa' }))
    expect(screen.getByRole('menuitem', { name: 'Modifier' })).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Réinitialiser le mot de passe' })).toHaveFocus()

    await userEvent.click(document.body)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
