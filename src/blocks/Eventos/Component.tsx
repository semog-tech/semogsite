import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { EventosBlock as Props } from '@/types/blocks'
import { VideoDoEvento } from './VideoDoEvento'

/**
 * O que a Semog faz fora da administração. Os painéis grudam no topo e o seguinte cobre o
 * anterior (só CSS). `proximo` é onde entra a inscrição quando a data de um evento sair.
 */
export function EventosBlock({ title, titleAccent, text, video, paineis, proximo }: Props) {
  return (
    <>
      <section className="ev-abre">
        <Container className="ev-abre-grade">
          <div>
            <h1>
              <Destaque texto={title} trecho={titleAccent} />
            </h1>
            <p>{text}</p>
          </div>
          <VideoDoEvento {...video} />
        </Container>
      </section>

      <div className="ev-pilha">
        {paineis.map((painel) => (
          <section key={painel.title} className="ev-painel" data-tom={painel.tom}>
            {painel.image && (
              <div className="ev-foto" aria-hidden="true">
                <ImageMedia resource={{ ...painel.image, alt: '' }} fill sizes="100vw" />
              </div>
            )}
            <Container>
              <p className="ev-onde">{painel.onde}</p>
              <h2>{painel.title}</h2>
              <p className="ev-texto">{painel.text}</p>
              {painel.edicoes && (
                <ul>
                  {painel.edicoes.map((edicao) => (
                    <li key={edicao.ano}>
                      <b>{edicao.ano}</b>
                      <span>{edicao.text}</span>
                    </li>
                  ))}
                </ul>
              )}
              {painel.cta && (
                <Button href={painel.cta.href} variant="white" withArrow>
                  {painel.cta.label}
                </Button>
              )}
            </Container>
          </section>
        ))}
      </div>

      <section className="ev-proximo sec-light">
        <Container>
          <div>
            <h2 className="text-h2">
              <Destaque texto={proximo.title} trecho={proximo.titleAccent} variant="brand" />
            </h2>
            <p>{proximo.text}</p>
            <small>{proximo.nota}</small>
          </div>
          <Button href={proximo.cta.href} variant="primary" size="lg" withArrow>
            {proximo.cta.label}
          </Button>
        </Container>
      </section>
    </>
  )
}
