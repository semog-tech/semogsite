/** Link de "saiba mais" dentro de um cartão: texto, linha e seta, na cor do próprio cartão. */
export function Seguir({ label, href }: { label: string; href: string }) {
  return (
    <a className="seguir" href={href}>
      <span>{label}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
