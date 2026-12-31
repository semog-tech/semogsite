import { Container } from '@/components/ui/Container'
import type { LegalHeroBlock as LegalHeroBlockType } from '@/types/blocks'

/** Abertura das páginas de Privacidade e Termos: título e data da última atualização. */
export function LegalHeroBlock({ headline, updatedText }: LegalHeroBlockType) {
  return (
    <section className="legal-hero">
      <Container>
        <h1>{headline}</h1>
        {updatedText && <p className="upd">{updatedText}</p>}
      </Container>
    </section>
  )
}
