import { ContactForm } from '@/components/forms/ContactForm'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { FormEmbedBlock as FormEmbedBlockType } from '@/types/blocks'

/** Formulário de contato em painel branco. O de proposta tem bloco próprio (`propostaAbertura`). */
export function FormEmbedBlock({ title, titleAccent, text }: FormEmbedBlockType) {
  return (
    <section className="fale pf-aberta">
      <Container>
        <div className="pf-painel">
          <div className="pf-diz">
            {title && (
              <h2>
                <Destaque texto={title} trecho={titleAccent} variant="brand" />
              </h2>
            )}
            {text && <p>{text}</p>}
          </div>
          <div className="pf-form sec-light">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  )
}
