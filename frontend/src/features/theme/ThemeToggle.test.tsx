import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { adminUser, healthPayload, jsonResponse, mockApi } from '../../test/apiMock'
import { renderApp } from '../../test/renderApp'
import { THEME_STORAGE_KEY } from './themeContext'

function mockApp() {
  return mockApi({
    'GET /api/me': () => jsonResponse({ user: adminUser }),
    'GET /api/health': () => jsonResponse(healthPayload),
  })
}

afterEach(() => {
  window.localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('Thème clair / sombre et en-tête', () => {
  it('bascule le mode sombre depuis l’en-tête et mémorise le choix', async () => {
    mockApp()

    renderApp('/app')

    const versSombre = await screen.findByRole('button', { name: 'Passer en mode sombre' })
    expect(document.documentElement).not.toHaveClass('dark')

    await userEvent.click(versSombre)

    expect(document.documentElement).toHaveClass('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    await userEvent.click(screen.getByRole('button', { name: 'Passer en mode clair' }))

    expect(document.documentElement).not.toHaveClass('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('applique le choix mémorisé au chargement', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    mockApp()

    renderApp('/app')

    expect(await screen.findByRole('button', { name: 'Passer en mode clair' })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
  })

  it('affiche l’en-tête sans « View site », langue ni notifications', async () => {
    mockApp()

    renderApp('/app')

    await screen.findByRole('button', { name: 'Passer en mode sombre' })
    const header = screen.getByRole('banner')

    expect(header).toHaveTextContent('Accueil')
    expect(header).toHaveTextContent('Administrateur')
    expect(screen.queryByText(/View site/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /langue/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /notifications/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByPlaceholderText(/recherche/i)).not.toBeInTheDocument()
  })
})
