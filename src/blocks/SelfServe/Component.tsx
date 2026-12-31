import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import { ATRIBUTO_CAMINHO, linkWhatsApp } from '@/lib/triagem'
import { AoVer } from '@/motion/AoVer'
import type { SelfServeBlock as SelfServeBlockType } from '@/types/blocks'

type Item = NonNullable<SelfServeBlockType['items']>[number]

/**
 * Atalho de quem já é cliente. O link de WhatsApp leva o caminho `cliente` da
 * triagem: assim o clique mantém a mensagem do pedido e não conta como lead
 * no GA4 nem no Google Ads (ver `LeadClickTracker`).
 */
function Atalho({ item }: { item: Item }) {
  const zap = item.mensagem
    ? { href: linkWhatsApp(item.mensagem), [ATRIBUTO_CAMINHO]: 'cliente' }
    : { href: item.href }
  const interno = !item.mensagem && item.href?.startsWith('/')
  return (
    <li>
      <a {...zap} {...(interno ? {} : { target: '_blank', rel: 'noopener' })}>
        <span>
          <strong>{item.title}</strong>
          <small>{item.description}</small>
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </li>
  )
}

export function SelfServeBlock({ title, titleAccent, text, items }: SelfServeBlockType) {
  if (!items || items.length === 0) return null
  return (
    <section className="atalhos sec-light">
      <Container>
        <div className="atalhos-grade">
          <div>
            <h2 className="text-h2">
              <Destaque texto={title} trecho={titleAccent} variant="brand" />
            </h2>
            {text && <p>{text}</p>}
          </div>
          <AoVer as="ul">
            {items.map((item) => (
              <Atalho key={item.id ?? item.title} item={item} />
            ))}
          </AoVer>
        </div>
      </Container>
    </section>
  )
}
