import { img } from '@/../content/media'
import { home } from '@/../content/pages/home'
import { solucoes } from '@/../content/pages/solucoes'
import { FaqBlock } from '@/blocks/Faq/Component'
import { ReconhecimentoBlock } from '@/blocks/Reconhecimento/Component'
import { SemogOneBlock } from '@/blocks/SemogOne/Component'
import { SolucoesServicosBlock } from '@/blocks/Solucoes/Servicos'
import { PropostaFormAb } from '@/components/forms/PropostaFormAb'
import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Creditos } from '@/components/ui/Creditos'
import { Destaque } from '@/components/ui/Destaque'
import type { CityLandingData } from '@/data/cityLandings'
import { scriptTesteFormulario } from '@/lib/testeFormulario'
import { AoVer } from '@/motion/AoVer'
import { Words } from '@/motion/Words'
import type { Block } from '@/types/blocks'

/**
 * Landing de unidade. O que muda por cidade vem de `@/data/cityLandings`; os
 * serviços, o Semog One e o ranking vêm do conteúdo das páginas que já os
 * contam, para o texto existir num lugar só. O título repete o termo de busca
 * (Google Ads e SEO) e o formulário do topo está em teste A/B: ver
 * `docs/teste-ab-formulario.md` antes de mexer nele.
 */
function bloco<T extends Block['blockType']>(blocos: Block[], tipo: T) {
  return blocos.find((b): b is Extract<Block, { blockType: T }> => b.blockType === tipo)
}

const servicos = bloco(solucoes.layout, 'solucoesServicos')
const semogOne = bloco(home.layout, 'semogOne')
const ranking = bloco(home.layout, 'reconhecimento')

const NUMEROS = [
  { valor: '35 anos', texto: 'administrando condomínios' },
  { valor: '650', texto: 'condomínios com a Semog' },
  { valor: '70 mil', texto: 'clientes atendidos' },
]

const TROCA = [
  { titulo: 'A gente conversa', texto: 'Você conta como é o condomínio e o que incomoda hoje.' },
  { titulo: 'A proposta chega', texto: 'Em até 24 horas úteis, feita para o seu condomínio.' },
  { titulo: 'A assembleia aprova', texto: 'A decisão de trocar é dos condôminos.' },
  {
    titulo: 'A gente faz a mudança',
    texto: 'Documentos, avisos e transição financeira, sem parar boletos nem pagamentos.',
  },
]

export function CityLanding({ data }: { data: CityLandingData }) {
  const { city, unit } = data
  return (
    <main className="cid">
      <section className="cid-abre">
        <div className="cid-fundo" aria-hidden="true">
          <ImageMedia
            resource={{ ...img(data.abertura), alt: '' }}
            fill
            sizes="100vw"
            priority
            fetchPriority="high"
          />
        </div>
        <Container className="cid-abre-grade">
          <div>
            <h1>
              <Destaque texto={`Administradora de condomínios em ${city}.`} trecho={`${city}.`} />
            </h1>
            <p>{data.heroSubhead}</p>
            <div className="cid-canais">
              <Button href={`https://wa.me/${unit.whatsapp}`} variant="glass">
                Falar no WhatsApp
              </Button>
              <a href={unit.phoneHref}>{unit.phoneDisplay}</a>
            </div>
          </div>
          <div id="proposta" className="cid-form sec-light">
            <h2>Receba uma proposta.</h2>
            <p>A unidade de {city} responde em até 24h úteis.</p>
            {/* O script decide a variante e a marca no <html> antes de o navegador
                pintar os formulários logo abaixo: nenhum troca depois de visível. */}
            <script
              // biome-ignore lint/security/noDangerouslySetInnerHtml: script nosso, montado de constantes em `@/lib/testeFormulario`, sem input de usuário
              dangerouslySetInnerHTML={{ __html: scriptTesteFormulario() }}
            />
            <PropostaFormAb cidade={data.cidadeNoFormulario} />
          </div>
        </Container>
      </section>

      <section className="cid-frase">
        <Container>
          <Words className="big">{data.frase}</Words>
          <AoVer as="dl">
            {NUMEROS.map(({ valor, texto }) => (
              <div key={valor}>
                <dt>{texto}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </AoVer>
        </Container>
      </section>

      {servicos && (
        <SolucoesServicosBlock
          {...servicos}
          title="O que sai das suas mãos."
          titleAccent="das suas mãos."
        />
      )}

      {semogOne && <SemogOneBlock {...semogOne} />}
      {ranking && <ReconhecimentoBlock {...ranking} passagem={undefined} />}

      <section className="cid-bairros sec-light">
        <Container>
          <div className="cid-bairros-abre">
            <h2 className="text-h2">
              <Destaque texto={data.bairrosTitulo} trecho={data.bairrosAccent} variant="brand" />
            </h2>
            <p>{data.localContext}</p>
          </div>
          <AoVer className="cid-rua">
            <ImageMedia
              resource={img(data.bairro)}
              fill
              sizes="(min-width: 1360px) 1280px, 100vw"
            />
            <ul aria-label={`Bairros atendidos em ${city}`}>
              {data.neighborhoods.map((bairro) => (
                <li key={bairro}>{bairro}</li>
              ))}
            </ul>
          </AoVer>
          <div className="cid-unidade">
            <div>
              <h3>Unidade {city}</h3>
              <p>{unit.address}</p>
            </div>
            <div>
              <a href={unit.phoneHref}>{unit.phoneDisplay}</a>
              <a href={unit.mapsHref} target="_blank" rel="noopener">
                Como chegar
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* Praça sem avaliação no Google (Campina Grande) não exibe a seção, nem o título. */}
      {data.testimonials.length > 0 && (
        <section className="cid-vozes sec-light">
          <Container>
            <h2 className="text-h2">
              <Destaque texto="Quem já é Semog conta." trecho="conta." variant="brand" />
            </h2>
            <AoVer className="cid-vozes-grade">
              {data.testimonials.map((d) => (
                <figure key={d.name}>
                  <blockquote>{d.quote}</blockquote>
                  <figcaption>
                    <b>{d.name}</b>
                    <small>{d.role}</small>
                  </figcaption>
                </figure>
              ))}
            </AoVer>
          </Container>
        </section>
      )}

      <section className="cid-troca">
        <Container>
          <h2 className="text-h2">
            <Destaque texto="Trocar é mais simples do que parece." trecho="do que parece." />
          </h2>
          <AoVer as="ol">
            {TROCA.map(({ titulo, texto }) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </AoVer>
        </Container>
      </section>

      <div className="cid-faq">
        <FaqBlock
          blockType="faq"
          title={`Dúvidas de quem procura administradora em ${city}.`}
          items={data.faq}
        />
      </div>

      <section className="cid-fim">
        <Container>
          <h2>
            {city} mora.
            <span>
              <Destaque texto="A Semog cuida." trecho="A Semog cuida." />
            </span>
          </h2>
          <Button href="#proposta" variant="white" withArrow>
            Solicitar proposta
          </Button>
          <Creditos itens={[]} />
        </Container>
      </section>
    </main>
  )
}
