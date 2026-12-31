/** Par de setas de um palco (`usePassos`). O lugar delas é o CSS de quem usa. */
export function Setas({
  atual,
  total,
  nome,
  vaiPara,
}: {
  atual: number
  total: number
  /** O que as setas trocam, no singular: "marco", "passo". */
  nome: string
  vaiPara: (i: number) => void
}) {
  return (
    <div className="hist-setas">
      <button
        type="button"
        aria-label={`Voltar um ${nome}`}
        disabled={atual === 0}
        onClick={() => vaiPara(atual - 1)}
      >
        <Seta d="M19 12H5m6-6-6 6 6 6" />
      </button>
      <button
        type="button"
        aria-label={`Avançar um ${nome}`}
        disabled={atual === total - 1}
        onClick={() => vaiPara(atual + 1)}
      >
        <Seta d="M5 12h14m-6-6 6 6-6 6" />
      </button>
    </div>
  )
}

function Seta({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
