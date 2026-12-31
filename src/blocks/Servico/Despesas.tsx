'use client'
import { useState } from 'react'
import type { ServicoAberturaBlock } from '@/types/blocks'

type Props = NonNullable<ServicoAberturaBlock['despesas']>

/** O mês em lista: cada despesa aberta puxa a nota dela. Dados fictícios, avisados em `note`. */
export function Despesas({ title, items, note }: Props) {
  const [aberta, setAberta] = useState(0)
  const nota = items[aberta]
  return (
    <div className="srv-livro">
      <div className="srv-livro-lista">
        <h2>{title}</h2>
        {items.map((item, i) => (
          <button
            key={item.nome}
            type="button"
            aria-pressed={i === aberta}
            onClick={() => setAberta(i)}
          >
            <span>{item.nome}</span>
            <b>{item.valor}</b>
          </button>
        ))}
      </div>
      {/* A chave refaz a nota a cada troca, e é isso que repete a entrada dela. */}
      <div className="srv-nota" key={nota.nome} aria-live="polite">
        <b>{nota.documento}</b>
        <span>{nota.fornecedor}</span>
        <i />
        <i />
        <i />
        <p>
          {nota.nome}
          <strong>{nota.valor}</strong>
        </p>
        <small>Pagamento anexado</small>
      </div>
      <p className="srv-aviso">{note}</p>
    </div>
  )
}
