import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { ServicoAberturaBlock as Props } from '@/types/blocks'
import { Despesas } from './Despesas'

/** Abertura das páginas de serviço: a cidade ao anoitecer, ou as despesas do mês para abrir. */
export function ServicoAberturaBlock({ title, titleAccent, text, image, despesas, ctas }: Props) {
  return (
    <section className={despesas ? 'srv-abre srv-abre-despesas' : 'srv-abre'}>
      {image && (
        <div className="cid-fundo" aria-hidden="true">
          <ImageMedia
            resource={{ ...image, alt: '' }}
            fill
            sizes="100vw"
            priority
            fetchPriority="high"
          />
        </div>
      )}
      <Container className="srv-abre-grade">
        <div>
          <h1>
            <Destaque texto={title} trecho={titleAccent} />
          </h1>
          <p>{text}</p>
          <div className="srv-acoes">
            {ctas.map((cta) => (
              <Button key={cta.href} href={cta.href} variant={cta.variant}>
                {cta.label}
              </Button>
            ))}
          </div>
        </div>
        {despesas && <Despesas {...despesas} />}
      </Container>
    </section>
  )
}
