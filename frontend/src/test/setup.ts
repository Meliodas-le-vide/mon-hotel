import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Pas de globals Vitest dans ce projet : le démontage de React Testing Library
// est enregistré explicitement après chaque test.
afterEach(() => {
  cleanup()
})
