type AvatarProps = {
  name: string
  size?: 'sm' | 'md' | 'lg'
}

const DIMENSIONS: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
}

/** Avatar rond à initiales (DESIGN.md §5.3). */
export function Avatar({ name, size = 'md' }: AvatarProps) {
  const initiales =
    name
      .split(' ')
      .filter((mot) => mot !== '')
      .slice(0, 2)
      .map((mot) => mot.charAt(0).toUpperCase())
      .join('') || '?'

  const dimensions = DIMENSIONS[size]

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primaire font-semibold text-white ${dimensions}`}
    >
      {initiales}
    </span>
  )
}
