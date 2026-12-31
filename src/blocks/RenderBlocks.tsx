import type React from 'react'
import type { Block } from '@/types/blocks'
import { AppShowcaseBlock } from './AppShowcase/Component'
import { BlogFeaturedBlock } from './BlogFeatured/Component'
import { BlogListBlock } from './BlogList/Component'
import { CitiesBlock } from './Cities/Component'
import { ContactInfoBlock } from './ContactInfo/Component'
import { CookiePreferencesBlock } from './CookiePreferences/Component'
import { DevQuoteBlock } from './DevQuote/Component'
import { EventosBlock } from './Eventos/Component'
import { FaqBlock } from './Faq/Component'
import { FormEmbedBlock } from './FormEmbed/Component'
import { HeroBlock } from './Hero/Component'
import { LegalHeroBlock } from './LegalHero/Component'
import { ObraEtapasBlock } from './Obra/Etapas'
import { ObraGanhosBlock } from './Obra/Ganhos'
import { ObraPapeisBlock } from './Obra/Papeis'
import { PillarsBlock } from './Pillars/Component'
import { PropostaAberturaBlock } from './PropostaAbertura/Component'
import { PropostaBandBlock } from './PropostaBand/Component'
import { QuickLinksBlock } from './QuickLinks/Component'
import { ReconhecimentoBlock } from './Reconhecimento/Component'
import { RichTextBlock } from './RichText/Component'
import { SelfServeBlock } from './SelfServe/Component'
import { SemogOneBlock } from './SemogOne/Component'
import { ServicoAberturaBlock } from './Servico/Abertura'
import { ServicoComparadorBlock } from './Servico/Comparador'
import { ServicoMesBlock } from './Servico/Mes'
import { ServicoMosaicoBlock } from './Servico/Mosaico'
import { ServicoPassosBlock } from './Servico/Passos'
import { ServicoPrecoBlock } from './Servico/Preco'
import { ServicoRiscadoBlock } from './Servico/Riscado'
import { SociosBlock } from './Socios/Component'
import { SolucoesAberturaBlock } from './Solucoes/Abertura'
import { SolucoesPublicosBlock } from './Solucoes/Publicos'
import { SolucoesFilmeBlock } from './Solucoes/SemogOne'
import { SolucoesServicosBlock } from './Solucoes/Servicos'
import { StatsBlock } from './Stats/Component'
import { TimelineBlock } from './Timeline/Component'
import { WordsSectionBlock } from './WordsSection/Component'

// biome-ignore lint/suspicious/noExplicitAny: cada componente valida seu próprio bloco
const map: Record<string, (props: any) => React.ReactNode> = {
  hero: HeroBlock,
  stats: StatsBlock,
  wordsSection: WordsSectionBlock,
  pillars: PillarsBlock,
  timeline: TimelineBlock,
  cities: CitiesBlock,
  socios: SociosBlock,
  appShowcase: AppShowcaseBlock,
  faq: FaqBlock,
  richText: RichTextBlock,
  cookiePreferences: CookiePreferencesBlock,
  blogList: BlogListBlock,
  blogFeatured: BlogFeaturedBlock,
  contactInfo: ContactInfoBlock,
  formEmbed: FormEmbedBlock,
  propostaAbertura: PropostaAberturaBlock,
  propostaBand: PropostaBandBlock,
  devQuote: DevQuoteBlock,
  quickLinks: QuickLinksBlock,
  selfServe: SelfServeBlock,
  legalHero: LegalHeroBlock,
  reconhecimento: ReconhecimentoBlock,
  semogOne: SemogOneBlock,
  solucoesAbertura: SolucoesAberturaBlock,
  solucoesServicos: SolucoesServicosBlock,
  solucoesFilme: SolucoesFilmeBlock,
  solucoesPublicos: SolucoesPublicosBlock,
  eventos: EventosBlock,
  servicoAbertura: ServicoAberturaBlock,
  servicoMes: ServicoMesBlock,
  servicoMosaico: ServicoMosaicoBlock,
  servicoPreco: ServicoPrecoBlock,
  servicoComparador: ServicoComparadorBlock,
  servicoPassos: ServicoPassosBlock,
  servicoRiscado: ServicoRiscadoBlock,
  obraEtapas: ObraEtapasBlock,
  obraPapeis: ObraPapeisBlock,
  obraGanhos: ObraGanhosBlock,
}

export function RenderBlocks({ blocks }: { blocks?: Block[] | null }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, i) => {
        const Comp = map[block.blockType]
        if (!Comp) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn(`[RenderBlocks] Tipo de bloco desconhecido: "${block.blockType}"`)
          }
          return null
        }
        return <Comp key={block.id ?? i} {...block} />
      })}
    </>
  )
}
