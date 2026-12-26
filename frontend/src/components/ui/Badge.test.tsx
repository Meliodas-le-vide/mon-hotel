import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge } from './Badge'

describe('Badge', () => {
  it('affiche le libellé texte avec un point décoratif et le ton demandé', () => {
    render(
      <Badge tone="success" dot>
        Actif
      </Badge>,
    )

    const badge = screen.getByText('Actif')

    expect(badge).toHaveAttribute('data-tone', 'success')
    expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('distingue les tons et la variante pleine', () => {
    const { rerender } = render(<Badge tone="error">Inactif</Badge>)
    expect(screen.getByText('Inactif')).toHaveAttribute('data-tone', 'error')

    rerender(
      <Badge tone="brand" variant="solid">
        Administrateur
      </Badge>,
    )
    expect(screen.getByText('Administrateur')).toHaveAttribute('data-tone', 'brand')
    expect(screen.getByText('Administrateur').className).toContain('bg-primaire')
  })
})
