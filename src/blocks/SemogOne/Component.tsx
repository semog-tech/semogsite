import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import { Section } from '@/components/ui/Section'
import { Seguir } from '@/components/ui/Seguir'
import { AoVer } from '@/motion/AoVer'
import { Reveal } from '@/motion/reveal'
import type { SemogOneBlock as SemogOneBlockType } from '@/types/blocks'

/**
 * Semog One na home: os recursos do sistema, cada um com um desenho da
 * própria tela. Os desenhos usam dados fictícios (o rodapé da seção diz isso)
 * e são decorativos para leitor de tela: o texto do cartão já conta tudo.
 */
const TELAS: Record<SemogOneBlockType['cards'][number]['tela'], ReactNode> = {
  ata: (
    <div className="so-tela so-ata">
      <div className="so-votos">
        <b>Reforma da fachada</b>
        {[
          ['A favor', 22, '100%'],
          ['Contra', 4, '18%'],
          ['Abstenção', 2, '9%'],
        ].map(([nome, votos, largura]) => (
          <p key={nome}>
            <span>{nome}</span>
            <i
              style={{
                width: `calc((100% - 9rem) * ${Number.parseInt(String(largura), 10) / 100})`,
              }}
            />
            <strong>{votos}</strong>
          </p>
        ))}
      </div>
      <div className="so-doc">
        <b>Ata da assembleia</b>
        <p>Colocada em votação, a reforma da fachada foi</p>
        <p className="so-trava">aprovada com 22 votos a favor, 4 contra e 2 abstenções.</p>
        <small>Trecho travado, veio da votação</small>
      </div>
    </div>
  ),
  assinatura: (
    <div className="so-tela so-assina">
      <b>Ata da assembleia</b>
      {['Presidente da mesa', 'Secretário da mesa'].map((quem) => (
        <p key={quem}>
          <span>{quem}</span>
          <strong>Assinou</strong>
        </p>
      ))}
    </div>
  ),
  whatsapp: (
    <div className="so-tela so-zap">
      {[
        ['Boleto do condomínio', 'Vence dia 10'],
        ['Convocação de assembleia', 'Quinta, às 19h'],
        ['Comunicado', 'Limpeza da caixa d’água na terça'],
      ].map(([titulo, detalhe]) => (
        <p key={titulo}>
          <strong>{titulo}</strong>
          <span>{detalhe}</span>
        </p>
      ))}
    </div>
  ),
  despesa: (
    <div className="so-tela so-liga">
      {[
        ['Comprovante de energia', 'Conta de energia'],
        ['Comprovante do elevador', 'Contrato de manutenção'],
        ['Comprovante de limpeza', 'Material de limpeza'],
      ].map(([de, para]) => (
        <p key={de}>
          <span>{de}</span>
          <i />
          <span>{para}</span>
        </p>
      ))}
    </div>
  ),
  previsao: (
    <div className="so-tela so-prev">
      {[
        ['Equipe', 92],
        ['Contratos', 64],
        ['Consumo', 48],
        ['Manutenção', 30],
        ['Reserva', 18],
      ].map(([nome, altura]) => (
        <p key={nome}>
          <i style={{ height: `${altura}%` }} />
          <span>{nome}</span>
        </p>
      ))}
    </div>
  ),
}

export function SemogOneBlock({ title, titleAccent, text, cards, note, cta }: SemogOneBlockType) {
  return (
    <Section className="so" id="semog-one">
      <Container>
        <div className="so-abre">
          <Reveal as="h2" className="m-0">
            <Destaque texto={title} trecho={titleAccent} />
          </Reveal>
          <Reveal delay={0.08}>
            <p>{text}</p>
            <Button href={cta.href} variant="ghost" withArrow>
              {cta.label}
            </Button>
          </Reveal>
        </div>
        <div className="so-grade">
          {cards.map((card) => (
            <AoVer key={card.tela} className={`so-card so-card-${card.tela}`}>
              <div className="so-diz">
                <h3>{card.title}</h3>
                <p>{card.text}</p>
                {card.link && <Seguir {...card.link} />}
              </div>
              <div aria-hidden="true">{TELAS[card.tela]}</div>
            </AoVer>
          ))}
        </div>
        <p className="so-nota">{note}</p>
      </Container>
    </Section>
  )
}
