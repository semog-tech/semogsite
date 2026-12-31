/**
 * Cenas dos marcos que não têm foto. São ilustrações: sem valor, nome de
 * condomínio ou dado que pareça real. O movimento está em `theme.css`
 * (`.cena-chat`, `.cena-contas`) e começa quando o marco vira o atual.
 */
export function CenaChat() {
  return (
    <div className="cena-chat" aria-hidden="true">
      <p className="bot">
        Votação aberta. Você aprova a pintura da fachada?
        <span className="opcoes">
          <b>Sim</b>
          <b>Não</b>
        </span>
      </p>
      <p className="eu">Sim</p>
      <p className="bot digita">
        <i />
        <i />
        <i />
      </p>
      <p className="bot fim">Voto registrado. Obrigada!</p>
    </div>
  )
}

export function CenaContas() {
  return (
    <div className="cena-contas" aria-hidden="true">
      <div className="folha tras" />
      <div className="folha">
        <strong>Prestação de contas</strong>
        <div className="barras">
          {[46, 62, 54, 78, 68, 92].map((altura) => (
            <i key={altura} style={{ height: `${altura}%` }} />
          ))}
        </div>
        {['Receitas', 'Despesas', 'Documentos'].map((linha) => (
          <p key={linha}>
            {linha}
            <i />
          </p>
        ))}
      </div>
      <span className="selo">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Assinada
      </span>
    </div>
  )
}

export function CenaOne() {
  return (
    <div className="cena-one" aria-hidden="true">
      <div className="janela">
        <strong>Semog One</strong>
        {[
          ['Assembleia', 'Votação encerrada'],
          ['Ata', 'Pronta para assinar'],
          ['Convocação', 'Enviada pelo WhatsApp'],
          ['Despesa', 'Comprovante encontrado'],
        ].map(([assunto, estado]) => (
          <p key={assunto}>
            <b>{assunto}</b>
            <span>{estado}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              aria-hidden="true"
            >
              <path d="m6 12.5 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </p>
        ))}
      </div>
    </div>
  )
}
