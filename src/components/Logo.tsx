interface LogoProps {
  className?: string
  withText?: boolean
  variant?: 'light' | 'dark'
}

/** Marca de la app: monograma tipo escudo (azul) + dorado, con wordmark. */
export default function Logo({ className = '', withText = true, variant = 'dark' }: LogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-brand-900'
  const tagColor = variant === 'light' ? 'text-brand-100' : 'text-brand-500'
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#00529b" />
        <path d="M16 16h7l9 22 9-22h7L34 48h-4L16 16z" fill="#fff" />
        <circle cx="32" cy="13" r="3" fill="#f2a900" />
      </svg>
      {withText && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-lg font-extrabold ${textColor}`}>Mis Estudios</span>
          <span className={`text-[10px] font-semibold tracking-wide ${tagColor}`}>
            Guías de estudio
          </span>
        </span>
      )}
    </span>
  )
}
