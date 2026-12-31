/** Aviso das imagens de cidade feitas com IA e, se houver, autores dos vídeos. */
export function Creditos({ itens }: { itens: { texto: string; href: string }[] }) {
  return (
    <p className="pf-creditos">
      Imagens das cidades ilustrativas, criadas com IA.
      {itens.length > 0 && ' Vídeos da abertura: '}
      {itens.map(({ texto, href }, i) => (
        <span key={href}>
          {i > 0 && '; '}
          <a href={href} target="_blank" rel="noopener noreferrer">
            {texto}
          </a>
        </span>
      ))}
      {itens.length > 0 && '.'}
    </p>
  )
}
