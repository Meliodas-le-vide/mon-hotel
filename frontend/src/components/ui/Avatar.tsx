type AvatarProps = {
  name: string
  size?: 'sm' | 'md'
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

  const dimensions = size === 'sm' ? 'h-9 w-9 text-xs' : 'h-10 w-10 text-sm'

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primaire font-semibold text-white ${dimensions}`}
    >
      {initiales}
    </span>
  )
}
