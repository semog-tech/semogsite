/**
 * Dados por cidade das landings de unidade (renderizadas pelo componente
 * `CityLanding`, não pelo CMS). As partes IGUAIS entre as cidades (soluções,
 * diferenciais, passos, autoridade G20) ficam no componente; aqui só o que
 * muda por cidade. NAP fiel à `UNITS` de `src/lib/seo.ts` (mesma fonte do
 * JSON-LD, pra NAP consistente).
 */

import type { PropostaValues } from '@/lib/form-schemas'

export type CityTestimonial = { quote: string; name: string; role: string }
export type CityFaq = { question: string; answer: string }

export type CityLandingData = {
  slug: string
  city: string
  /**
   * Opção do campo "Cidade do condomínio" do formulário de proposta que
   * corresponde a esta praça. Declarada aqui, e não inferida do slug pelo
   * formulário, porque `cidade` é OBRIGATÓRIA desde 16/09/2026: na landing o
   * campo não é perguntado (já sabemos qual é), então ele precisa chegar
   * preenchido desde o primeiro render — inferir num efeito deixaria uma janela
   * com o campo obrigatório vazio, e um slug novo sem entrada no mapa quebraria
   * o envio em silêncio. Tipada contra o enum, então o `tsc` cobra a praça nova.
   */
  cidadeNoFormulario: PropostaValues['cidade']
  uf: string
  ufFull: string
  /** Imagem de compartilhamento, em `public/cities/<slug-curto>.jpg`. */
  image: string
  /** Imagens da página (`content/media.ts`): a abertura e uma rua de bairro. */
  abertura: string
  bairro: string
  /**
   * Título e descrição da SERP, escritos um a um — NÃO um template com o
   * topônimo trocado, que era o formato anterior (as quatro descrições eram a
   * mesma frase e as quatro repetiam o título dentro dela, queimando os
   * primeiros caracteres do snippet).
   *
   * Título: "Administradora de Condomínios em <cidade>", o termo que se busca,
   * seguido da marca. Recife e Belém levam "35 anos" e João Pessoa leva "G20".
   * Campina Grande fica só com a marca, porque o topônimo longo não deixa
   * espaço. Em Recife os 35 anos são da própria unidade, que é a fundação. Em
   * Belém, a vírgula ("Semog, 35 anos") prende o número à marca, não à praça.
   *
   * Descrição: não repete o termo do título. Traz o bairro da unidade e o que
   * só aquela praça tem: 1991 em Recife, a assembleia online e o G20 em João
   * Pessoa, os bairros em Campina Grande, os 35 anos e +650 condomínios da
   * Semog em Belém. As quatro fecham igual, com "proposta em até 24h úteis",
   * o prazo que o formulário promete. Até 25/11/2026 Belém e Campina Grande
   * fechavam com o telefone, que não é clicável no snippet, e João Pessoa não
   * chamava para a proposta. O Search Console mostrava clique quase nulo mesmo
   * no top 3 (Belém: 1 clique em 115 impressões na posição 1–2). Número só o
   * que o site já afirma.
   *
   * Medidos em Arial 20px (título) e 14px (descrição), que é a métrica de
   * corte do Google: alvo de 580px e 920px.
   */
  meta: { title: string; description: string }
  heroSubhead: string
  /** Frase que acende ao rolar; o trecho em `<em>` sai em degradê. Datas da cronologia confirmada. */
  frase: string
  /** Título da seção de bairros e o fim dele, em degradê. */
  bairrosTitulo: string
  bairrosAccent: string
  /** Texto único por cidade (SEO local). */
  localContext: string
  neighborhoods: string[]
  unit: {
    address: string
    phoneDisplay: string
    phoneHref: string
    whatsapp: string
    /**
     * A ficha exata do Google Business Profile desta unidade, pelo CID que a
     * própria API publica (`metadata.mapsUri`) — é o mesmo destino do `hasMap`
     * do JSON-LD (`UNITS` em `src/lib/seo.ts`). Era uma busca textual
     * (`maps.google.com/?q=Semog+...`): o botão "Como chegar" abria uma lista
     * de resultados, não a ficha, e nada ligava a landing à unidade.
     */
    mapsHref: string
  }
  /**
   * Trechos de avaliações REAIS de 5 estrelas da ficha do Google Business
   * Profile DESTA praça (até 3). Até 06/10/2026 eram depoimentos fictícios
   * herdados do protótipo, com nome, cargo e prédio inventados.
   *
   * Regras: texto citado fielmente (corte só marcado com "…", sem corrigir
   * grafia); nome abreviado como primeiro nome + inicial; `role` é só a origem
   * e o mês da avaliação — nunca cargo ou prédio. Praça sem avaliação fica com
   * lista vazia, e o componente omite a seção inteira. Não vira `Review` nem
   * `aggregateRating` no JSON-LD: avaliação republicada pela própria empresa
   * não pode ser dado estruturado.
   */
  testimonials: CityTestimonial[]
  faq: CityFaq[]
}

/** Nome próprio com o gênero que ele exige — o gênero não é dedutível do nome. */
type Gendered = { name: string; gender: 'm' | 'f' }

/**
 * "todo o Grande Recife", "toda a Grande Belém" — o quantificador concorda com o
 * gênero declarado, nunca com um artigo escrito à mão. O artigo já esteve fixo
 * no feminino na pergunta do FAQ ("toda a Grande Recife"), que ainda vai pro
 * JSON-LD de FAQPage.
 */
function whole(subject: Gendered): string {
  const todo = subject.gender === 'f' ? 'toda' : 'todo'
  return `${todo} ${subject.gender === 'f' ? 'a' : 'o'} ${subject.name}`
}

const WHATSAPP = '551130034506'

function standardFaq(city: string, uf: string, region: Gendered): CityFaq[] {
  return [
    {
      question: `Qual a melhor administradora de condomínios de ${city}?`,
      answer: `Com 35 anos de mercado, mais de 650 condomínios e o 3º ciclo consecutivo no G20 da Superlógica, a Semog é referência no Nordeste e Norte, com unidade em ${city}/${uf} e prestação de contas 100% digital: balancete com assinatura digital, documentos e gráficos abertos ao condômino.`,
    },
    {
      question: `Quanto custa uma administradora em ${city}?`,
      answer:
        'Depende do porte do condomínio e dos serviços contratados. Envie os dados do seu condomínio e receba uma proposta personalizada em até 24 horas úteis, sem compromisso.',
    },
    {
      question: 'Como funciona a troca de administradora?',
      answer:
        'Aprovada a troca em assembleia, a equipe local conduz a migração completa: documentos, comunicação aos condôminos e transição financeira, sem interromper boletos nem pagamentos.',
    },
    {
      question: `Vocês atendem ${whole(region)}?`,
      answer: `Sim. Atendemos ${city} e toda a região, com equipe local e atendimento próximo, do financeiro à assembleia.`,
    },
    {
      question: 'A Semog tem aplicativo?',
      answer:
        'Sim. Boletos, reservas, assembleias e avisos numa interface que o morador realmente usa, para síndicos e condôminos.',
    },
  ]
}

export const CITY_LANDINGS: Record<string, CityLandingData> = {
  recife: {
    slug: 'administradora-de-condominios-recife',
    city: 'Recife',
    cidadeNoFormulario: 'Recife e região',
    uf: 'PE',
    ufFull: 'Pernambuco',
    image: '/cities/recife.jpg',
    abertura: 'recife-hora-azul.webp',
    bairro: 'recife-bairro.webp',
    meta: {
      title: 'Administradora de Condomínios em Recife há 35 anos | Semog',
      description:
        'Desde 1991 no Recife, com unidade na Madalena e equipe de Boa Viagem a Casa Forte. Contas 100% digitais e proposta em até 24h úteis.',
    },
    heroSubhead: 'Desde 1991, uma equipe daqui cuida do condomínio, do boleto à assembleia.',
    frase:
      'A Semog nasceu no Recife, em 1991. <em>A cidade cresceu para cima, e nós seguimos cuidando de quem mora nela.</em>',
    bairrosTitulo: 'De Boa Viagem a Casa Forte.',
    bairrosAccent: 'a Casa Forte.',
    localContext:
      'A unidade fica na Madalena, com financeiro e contábil próprios. Atendemos do prédio na praia ao condomínio de bairro, no Grande Recife e em todo Pernambuco.',
    neighborhoods: [
      'Boa Viagem',
      'Casa Forte',
      'Graças',
      'Madalena',
      'Espinheiro',
      'Parnamirim',
      'Aflitos',
      'Pina',
      'Jaqueira',
      'Torre',
    ],
    unit: {
      address: 'R. Bartolomeu de Gusmão, 217 · Madalena',
      phoneDisplay: '(81) 3316-0265',
      phoneHref: 'tel:+558133160265',
      whatsapp: WHATSAPP,
      mapsHref: 'https://www.google.com/maps?cid=4494775482860487078',
    },
    testimonials: [
      {
        quote:
          'Administradora moderna e com todos os serviços em aplicativos , para consulta dos condôminos ….',
        name: 'Christovam Jr.',
        role: 'Avaliação no Google · mar/2026',
      },
      {
        quote:
          'Gostaria de agradecer a equipe da Semog a atenção em me reenviar uns boletos da taxa de condomínio que eu precisava, boletos antigos. Especialmente ao funcionário Robson que muito solicito, prontamente providenciou a minha solicitação!',
        name: 'Elisabete V.',
        role: 'Avaliação no Google · mai/2026',
      },
      {
        quote:
          'Uma empresa muito estruturada e proativa nas suas prestações de serviços, funcionários excelentes sempre a disposição para qualquer necessidade dos clientes e visitantes. Referência em administração de bens.',
        name: 'David C.',
        role: 'Avaliação no Google · out/2019',
      },
    ],
    faq: standardFaq('Recife', 'PE', { name: 'Grande Recife', gender: 'm' }),
  },

  'joao-pessoa': {
    slug: 'administradora-de-condominios-joao-pessoa',
    city: 'João Pessoa',
    cidadeNoFormulario: 'João Pessoa e região',
    uf: 'PB',
    ufFull: 'Paraíba',
    image: '/cities/joao-pessoa.jpg',
    abertura: 'joao-pessoa-hora-azul-larga.webp',
    bairro: 'joao-pessoa-bairro.webp',
    meta: {
      title: 'Administradora de Condomínios em João Pessoa | G20 · Semog',
      description:
        'Unidade em Manaíra, contas 100% digitais e assembleia online para quem mora fora. 5º no G20 Condo da Superlógica. Proposta em até 24h úteis.',
    },
    heroSubhead: 'Uma equipe em Manaíra para cuidar do condomínio, do boleto à assembleia.',
    frase:
      'Desde 2004 em João Pessoa. <em>Com gente que conhece a orla, os bairros e a pressa de quem precisa de resposta.</em>',
    bairrosTitulo: 'Do Bessa ao Altiplano.',
    bairrosAccent: 'ao Altiplano.',
    localContext:
      'A unidade fica em Manaíra. Atendemos dos prédios da orla aos condomínios do Altiplano e dos Bancários, em João Pessoa e em toda a Paraíba.',
    neighborhoods: [
      'Manaíra',
      'Tambaú',
      'Cabo Branco',
      'Bessa',
      'Aeroclube',
      'Altiplano',
      'Bancários',
      'Jardim Oceania',
      'Miramar',
      'Intermares',
    ],
    unit: {
      address: 'Av. Guarabira, 834 · Manaíra',
      phoneDisplay: '(83) 3224-1228',
      phoneHref: 'tel:+558332241228',
      whatsapp: WHATSAPP,
      mapsHref: 'https://www.google.com/maps?cid=1666358071032665691',
    },
    testimonials: [
      {
        quote:
          'Atendimento aconchegante e familiar! Impecável e super me ajudou. Parabéns para todos pelo trabalho 🫶🏼',
        name: 'Adila P.',
        role: 'Avaliação no Google · abr/2026',
      },
      {
        quote:
          'Gostaria de registrar formalmente a minha imensa satisfação com os serviços prestados por vocês. Como síndica profissional, sei o valor de uma administradora competente e parceira, e a Semog tem superado as minhas expectativas.',
        name: 'Nicia A.',
        role: 'Avaliação no Google · jun/2025',
      },
      {
        quote:
          'A empresa oferece serviço de qualidade atendendo as necessidades de seus clientes. Contamos com seu serviço em nosso condomínio e somos muito satisfeitos!',
        name: 'Sara A.',
        role: 'Avaliação no Google · out/2024',
      },
    ],
    faq: standardFaq('João Pessoa', 'PB', { name: 'Grande João Pessoa', gender: 'f' }),
  },

  'campina-grande': {
    slug: 'administradora-de-condominios-campina-grande',
    city: 'Campina Grande',
    cidadeNoFormulario: 'Campina Grande e região',
    uf: 'PB',
    ufFull: 'Paraíba',
    image: '/cities/campina-grande.jpg',
    abertura: 'campina-grande-hora-azul-larga.webp',
    bairro: 'campina-grande-bairro.webp',
    meta: {
      title: 'Administradora de Condomínios em Campina Grande | Semog',
      description:
        'Unidade no Catolé, equipe campinense e prestação de contas 100% digital, do Alto Branco ao Mirante. Proposta em até 24h úteis.',
    },
    heroSubhead: 'Uma equipe no Catolé para cuidar do condomínio, do boleto à assembleia.',
    frase:
      'Campina Grande ganhou a sua Semog em 2025. <em>Chegamos com 35 anos de estrada, equipe da cidade e um sistema que é só nosso.</em>',
    bairrosTitulo: 'Do Catolé ao Alto Branco.',
    bairrosAccent: 'ao Alto Branco.',
    localContext:
      'A unidade fica no Catolé. Atendemos toda Campina Grande e o agreste paraibano, com a proximidade de quem está na mesma cidade.',
    neighborhoods: [
      'Catolé',
      'Mirante',
      'Alto Branco',
      'Centro',
      'Prata',
      'Liberdade',
      'Bodocongó',
      'Itararé',
      'Sandra Cavalcante',
      'Palmeira',
    ],
    unit: {
      address: 'R. José Adnoste Roberto, 1001 · Catolé',
      phoneDisplay: '(83) 3201-9039',
      phoneHref: 'tel:+558332019039',
      whatsapp: WHATSAPP,
      mapsHref: 'https://www.google.com/maps?cid=13577165401970724901',
    },
    testimonials: [],
    faq: standardFaq('Campina Grande', 'PB', { name: 'região de Campina Grande', gender: 'f' }),
  },

  belem: {
    slug: 'administradora-de-condominios-belem',
    city: 'Belém',
    cidadeNoFormulario: 'Belém e região',
    uf: 'PA',
    ufFull: 'Pará',
    image: '/cities/belem.jpg',
    abertura: 'belem-hora-azul-larga.webp',
    bairro: 'belem-bairro.webp',
    meta: {
      title: 'Administradora de Condomínios em Belém | Semog, 35 anos',
      description:
        'Unidade na Cremação e equipe paraense, com os 35 anos e +650 condomínios da Semog. Contas 100% digitais e proposta em até 24h úteis.',
    },
    heroSubhead: 'Uma equipe na Cremação para cuidar do condomínio, do boleto à assembleia.',
    frase:
      'Em Belém desde 2019. <em>Com equipe paraense e a estrutura de quem administra condomínios há 35 anos.</em>',
    bairrosTitulo: 'Do Umarizal a Nazaré.',
    bairrosAccent: 'a Nazaré.',
    localContext:
      'A unidade fica na Cremação. Atendemos do edifício antigo ao recém-entregue, em Belém, na região metropolitana e em todo o Pará.',
    neighborhoods: [
      'Umarizal',
      'Nazaré',
      'Batista Campos',
      'Marco',
      'Cremação',
      'Reduto',
      'São Brás',
      'Cidade Velha',
      'Pedreira',
      'Guamá',
    ],
    unit: {
      address: 'Av. Alcindo Cacela, 2351, Sl 201 · Cremação',
      phoneDisplay: '(91) 3115-4700',
      phoneHref: 'tel:+559131154700',
      whatsapp: WHATSAPP,
      mapsHref: 'https://www.google.com/maps?cid=17883612711195798886',
    },
    testimonials: [
      {
        quote:
          'Uma administradora super competente, completa em todos os níveis desde orçamentos até uma assessoria completa nas assembléias do início ao final, garantindo pra nós síndicos uma tranquilidade e harmonia nas assembléias e em toda gestão.',
        name: 'Ana Cláudia D.',
        role: 'Avaliação no Google · set/2026',
      },
      {
        quote:
          'Me ajuda em tudo. Desde o início. Comecei como síndica sem saber nada. E eles são meu braço direito',
        name: 'Izabelle A.',
        role: 'Avaliação no Google · ago/2026',
      },
      {
        quote:
          'A Semog Administradora de Condomínio tem sido uma parceira essencial na gestão dos condomínios em que atuo como síndico profissional. Quando comecei, ainda sem experiência, a administradora me ajudou muito no dia a dia da função (e sabemos que não é fácil). …',
        name: 'Josias A.',
        role: 'Avaliação no Google · abr/2026',
      },
    ],
    faq: standardFaq('Belém', 'PA', { name: 'Grande Belém', gender: 'f' }),
  },
}
