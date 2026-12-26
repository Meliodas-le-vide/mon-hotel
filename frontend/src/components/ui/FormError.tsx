type FormErrorProps = {
  message: string | null
}

/** Encart d'erreur de formulaire en français (§4.2, §13.1). */
export function FormError({ message }: FormErrorProps) {
  if (message === null || message === '') {
    return null
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-error-500 bg-error-50 p-3 text-sm text-error-700"
    >
      {message}
    </div>
  )
}
