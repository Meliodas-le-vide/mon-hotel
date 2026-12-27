import type { ReactNode } from 'react'

import { APP_NAME } from '../../app/config'
import { IconBase } from '../ui/IconBase'

type AuthShellProps = {
  title: string
  subtitle?: string
  children: ReactNode
}

/** Gabarit de l'écran de connexion (DESIGN.md §4.2). */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-surface to-brand-100 px-4 py-10">
      <div
        aria-hidden="true"
        className="absolute -top-32 -right-32 -z-10 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-32 -z-10 h-96 w-96 rounded-full bg-warning-100/60 blur-3xl"
      />

      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primaire text-white shadow-theme-md">
            <IconBase name="concierge-bell" size={26} />
          </span>
          <h1 className="mt-5 text-3xl font-bold text-titre">{title}</h1>
          <p className="mt-1 text-sm text-texte-attenue">{subtitle ?? APP_NAME}</p>
        </div>

        <div className="rounded-2xl border border-bordure bg-surface p-6 shadow-theme-md md:p-8">
          {children}
        </div>

        <p className="mt-6 text-center text-xs text-texte-attenue">
          Accès réservé au personnel de l&apos;établissement.
        </p>
      </div>
    </div>
  )
}
