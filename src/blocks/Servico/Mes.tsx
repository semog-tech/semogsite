'use client'
import { useRef } from 'react'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import { Setas } from '@/components/ui/Setas'
import { usePassos } from '@/motion/usePassos'
import type { ServicoMesBlock as Props } from '@/types/blocks'

const DIAS = Array.from({ length: 30 }, (_, i) => i + 1)

/**
 * O mês do condomínio: os dias acendem conforme a rolagem ou as setas. Dia branco é decisão do
 * síndico. Sem JavaScript ou com movimento reduzido, o calendário aparece completo e os passos,
 * em lista.
 */
export function ServicoMesBlock({ title, titleAccent, items, note }: Props) {
  const ref = useRef<HTMLElement>(null)
  const { atual, rola, vaiPara } = usePassos(ref, items.length)
  const passoDoDia = (dia: number) => items.findIndex((item) => item.dias.includes(dia))

  return (
    <section ref={ref} className="srv-mes">
      <div className="srv-mes-palco">
        <Container className="srv-mes-grade">
          <div>
            <h2 className="text-h2">
              <Destaque texto={title} trecho={titleAccent} />
            </h2>
            <ol>
              {items.map((item, i) => (
                <li key={item.title} data-atual={!rola || i === atual || undefined}>
                  <span data-quem={item.quem}>
                    {item.quem === 'sindico' ? 'Você decide' : 'A Semog faz'}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
            {rola && <Setas atual={atual} total={items.length} nome="passo" vaiPara={vaiPara} />}
          </div>
          <div className="srv-cal" aria-hidden="true">
            {DIAS.map((dia) => {
              const passo = passoDoDia(dia)
              const aceso = passo >= 0 && (!rola || passo <= atual)
              return (
                <span
                  key={dia}
                  data-aceso={aceso ? items[passo].quem : undefined}
                  data-agora={(rola && passo === atual) || undefined}
                >
                  {dia}
                </span>
              )
            })}
            <p>{note}</p>
          </div>
        </Container>
      </div>
    </section>
  )
}
