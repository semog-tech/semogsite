/**
 * Conteúdo de "A Semog" (slug `semog`), baseado em `_reference/semog.html`.
 * Datas de expansão corrigidas conforme confirmação da Semog em 10/09/2026.
 */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const semog: PageData = {
  slug: 'semog',
  // Rótulo administrativo real no Payload (confirmado via GET /api/pages).
  title: 'A Semog',
  meta: {
    title: 'A Semog: 35 anos administrando condomínios no Nordeste',
    description:
      'Fundada no Recife em 1991, hoje em João Pessoa, Campina Grande e Belém: 650 condomínios, 70 mil clientes e cadeira no G20 da Superlógica.',
  },
  layout: [
    // A home diz "Preocupe-se apenas em morar". Esta página é a resposta da empresa.
    {
      blockType: 'hero',
      headline: 'Desde 1991,\na preocupação\né nossa.',
      subhead:
        'Nascemos no Recife. Hoje cuidamos de condomínios em quatro cidades do Nordeste e do Norte.',
      poster: img('recife-boa-viagem-hora-azul.webp'),
      pageHeroOverlay: true,
      pageHeroMinHeight: '92dvh',
      pageHeroPosterOpacity: 1,
      pageHeroBgPosition: '70% 50%',
      pageHeroGradient:
        'linear-gradient(180deg, transparent 62%, var(--color-navy-900) 100%), linear-gradient(90deg, rgba(10,16,46,0.66) 0, rgba(10,16,46,0.42) min(560px, 100%), rgba(10,16,46,0) max(1100px, 100%))',
      pageHeroPaddingBottom: 'clamp(4rem, 9vw, 8rem)',
      // Convite leve: quem chega aqui está avaliando a empresa.
      ctas: [
        { label: 'Conhecer a história', href: '#historia', variant: 'white' },
        { label: 'Falar com a gente', href: '/contato', variant: 'glass' },
      ],
    },
    {
      blockType: 'wordsSection',
      text: 'Síndico não precisa entender de contabilidade, burocracia nem manutenção. <em>Esse trabalho é nosso. O de vocês é viver bem.</em>',
    },
    // Datas de expansão: `docs/design/cronologia-confirmada-semog.md`.
    {
      blockType: 'timeline',
      variant: 'palco',
      title: 'De 1991 até aqui.',
      titleAccent: 'até aqui.',
      items: [
        {
          date: '1991',
          title: 'Tudo começa no Recife',
          text: 'A Semog nasce em Pernambuco com uma convicção: condomínio bem administrado se prova com números.',
          image: img('recife-hora-azul.webp'),
          foco: '50% 40%',
        },
        {
          date: '2004',
          title: 'Chegada a João Pessoa',
          text: 'João Pessoa recebe a primeira Unidade na Paraíba, com equipe local e o mesmo padrão de governança.',
          image: img('joao-pessoa-hora-azul.webp'),
          foco: '60% 40%',
        },
        {
          date: '2018',
          title: 'Prestação de contas digital',
          text: 'Documentos, gráficos e assinatura num lugar só. A pasta de papel ficou para trás.',
          cena: 'contas',
        },
        {
          id: 'expansao-belem',
          date: '2019',
          title: 'O Norte entra no mapa',
          text: 'A Unidade de Belém leva o jeito Semog de administrar para além do Nordeste.',
          image: img('belem-hora-azul.webp'),
          foco: '50% 50%',
        },
        {
          date: '2020',
          title: 'Assembleia pelo WhatsApp',
          text: 'Na pandemia, as assembleias viraram virtuais. Lançamos o primeiro chatbot de administradora com votação pelo WhatsApp.',
          cena: 'chat',
        },
        {
          id: 'expansao-campina-grande',
          date: '2025',
          title: 'Chegada a Campina Grande',
          text: 'A segunda Unidade na Paraíba, e a quarta cidade da Semog.',
          image: img('campina-grande-hora-azul.webp'),
          foco: '30% 50%',
        },
        {
          id: 'semog-one',
          date: '2026',
          title: 'Nasce o Semog One',
          text: 'Em 2025, montamos uma equipe própria de desenvolvimento e começamos a trabalhar com IA. No ano seguinte, ela lançou o Semog One.',
          cena: 'one',
        },
        {
          date: '2026',
          title: '5º lugar no ranking',
          text: 'Pelo terceiro ciclo seguido, a Semog está no G20: as 20 administradoras de melhor desempenho entre os clientes da Superlógica.',
          image: img('g20-next-2026-02.webp'),
          foco: '52% 50%',
        },
      ],
    },
    {
      blockType: 'stats',
      variant: 'mapa',
      title: 'E hoje somos assim.',
      titleAccent: 'somos assim.',
      items: [
        { value: 650, prefix: '+', label: 'condomínios', detail: 'sob gestão completa.' },
        { value: 35, label: 'anos', detail: 'de mercado.' },
        { value: 70, prefix: '+', suffix: 'mil', label: 'clientes', detail: 'famílias e empresas.' },
        { value: 100, prefix: '+', label: 'colaboradores', detail: 'time próprio.' },
        { value: 3, label: 'estados', detail: 'Pernambuco, Paraíba e Pará.' },
      ],
    },
    {
      blockType: 'pillars',
      tom: 'gelo',
      items: [
        {
          title: 'Transparência',
          text: 'Cada número da prestação de contas tem o documento ao lado. Você confere, não precisa acreditar.',
          link: {
            label: 'Conheça a prestação de contas',
            href: '/prestacao-de-contas-condominio',
          },
        },
        {
          title: 'Retidão',
          text: 'Quem decide atende. Síndico e condômino têm acesso direto aos sócios.',
        },
        {
          title: 'Dinâmica',
          text: 'Financeiro, contábil e operações dentro de casa, com gente da sua cidade em cada Unidade.',
        },
      ],
    },
    {
      blockType: 'socios',
      tom: 'aberta',
      title: 'Tecnologia na operação. Gente na relação.',
      text: 'Investimos em tecnologia para sobrar tempo para o que importa: ouvir.',
      items: [],
      image: img('equipe-semog-praia.webp'),
    },
    // Sem `image`: o fecho fica aberto sobre o claro em que a foto da equipe termina.
    {
      blockType: 'propostaBand',
      variant: 'final',
      creditos: [],
      title: 'Peça uma proposta para o seu condomínio.',
      titleAccent: 'o seu condomínio.',
      text: 'Conte como é o seu condomínio. A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
