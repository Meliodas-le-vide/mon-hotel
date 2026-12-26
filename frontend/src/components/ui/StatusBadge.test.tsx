import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it('affiche le libellé avec un symbole, pas seulement une couleur (§4.2, §13.3)', () => {
    render(<StatusBadge tone="success" label="API joignable" />)

    const badge = screen.getByText('API joignable').closest('span')

    expect(badge).toHaveAttribute('data-tone', 'success')
    expect(badge).toHaveTextContent('✓')
    expect(badge?.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('distingue les tons erreur et neutre', () => {
    const { rerender } = render(<StatusBadge tone="error" label="Erreur" />)
    expect(screen.getByText('Erreur').closest('span')).toHaveAttribute('data-tone', 'error')
    expect(screen.getByText('Erreur').closest('span')).toHaveTextContent('✕')

    rerender(<StatusBadge tone="neutral" label="En attente" />)
    expect(screen.getByText('En attente').closest('span')).toHaveAttribute('data-tone', 'neutral')
    expect(screen.getByText('En attente').closest('span')).toHaveTextContent('•')
  })
})
