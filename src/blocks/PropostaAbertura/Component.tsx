import { PropostaForm } from '@/components/forms/PropostaForm'
import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Creditos } from '@/components/ui/Creditos'
import { Destaque } from '@/components/ui/Destaque'
import { TROCA } from '@/data/troca'
import { AoVer } from '@/motion/AoVer'
import type { PropostaAberturaBlock as PropostaAberturaBlockType } from '@/types/blocks'

/**
 * A `/proposta` inteira: a cidade ao anoitecer, o formulário completo em branco
 * e o que acontece depois do envio. Usa o visual das landings de cidade (`.cid*`).
 */
export function PropostaAberturaBlock({
  imagem,
  title,
  titleAccent,
  text,
  whatsapp,
  phone,
  formTitle,
  formText,
  passosTitle,
  passosAccent,
}: PropostaAberturaBlockType) {
  return (
    <div className="cid prop-pag">
      <section className="cid-abre">
        <div className="cid-fundo" aria-hidden="true">
          <ImageMedia
            resource={{ ...imagem, alt: '' }}
            fill
            sizes="100vw"
            priority
            fetchPriority="high"
          />
        </div>
        <Container className="cid-abre-grade">
          <div className="prop-diz">
            <h1>
              <Destaque texto={title} trecho={titleAccent} />
            </h1>
            <p>{text}</p>
            <div className="cid-canais">
              <Button href={whatsapp.href} variant="glass">
                {whatsapp.label}
              </Button>
              <a href={phone.href}>{phone.label}</a>
            </div>
          </div>
          <div className="cid-form prop-form sec-light">
            <h2>{formTitle}</h2>
            <p>{formText}</p>
            <PropostaForm temaTurnstile="light" />
          </div>
        </Container>
      </section>

      <section className="cid-troca">
        <Container>
          <h2 className="text-h2">
            <Destaque texto={passosTitle} trecho={passosAccent} />
          </h2>
          <AoVer as="ol">
            {TROCA.map((passo) => (
              <li key={passo.titulo}>
                <h3>{passo.titulo}</h3>
                <p>{passo.texto}</p>
              </li>
            ))}
          </AoVer>
          <Creditos itens={[]} />
        </Container>
      </section>
    </div>
  )
}
