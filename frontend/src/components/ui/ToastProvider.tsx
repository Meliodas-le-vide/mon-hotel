import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import IconBase from './IconBase'
import { ToastContext } from './toastContext'
import type { ToastContextValue, ToastTone } from './toastContext'

type ToastItem = {
  id: number
  message: string
  tone: ToastTone
}

/**
 * Affichage des retours utilisateur (succès / erreur) en bas à droite
 * (DESIGN.md §5.3), avec annonce accessible `status` ou `alert`.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const notify = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000)

    setToasts((items) => [...items, { id, message, tone }])

    window.setTimeout(() => {
      setToasts((items) => items.filter((item) => item.id !== id))
    }, 5000)
  }, [])

  const value = useMemo<ToastContextValue>(() => ({ notify }), [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-2 rounded-lg border bg-surface p-3 text-sm shadow-theme-lg ${
              toast.tone === 'success'
                ? 'border-success-500 text-success-700'
                : 'border-error-500 text-error-700'
            }`}
          >
            <IconBase
              name={toast.tone === 'success' ? 'check' : 'alert'}
              size={16}
              className="mt-0.5"
            />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
