import type { ReactNode } from 'react'

/** Confirmação do formulário de proposta (`PropostaForm`). */
export function PropostaRecebida({ titulo }: { titulo: ReactNode }) {
  return (
    <div role="status" className="py-[1.5rem] text-center">
      <div
        aria-hidden="true"
        className="mx-auto mb-[1.4rem] flex h-[72px] w-[72px] items-center justify-center rounded-pill border border-ice-400 bg-ice-400/10"
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20 6 9 17l-5-5"
            stroke="var(--color-ice-400)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h3 className="text-h3">{titulo}</h3>
      <p className="mx-auto m-0 max-w-[40ch] text-fg-2">
        Um consultor da Semog entra em contato pelo WhatsApp ou e-mail informado em até 24 horas
        úteis.
      </p>
    </div>
  )
}
