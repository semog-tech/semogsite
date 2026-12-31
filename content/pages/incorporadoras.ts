/**
 * Conteúdo de "Incorporadoras" (slug `incorporadoras`): a página original, com a
 * divisão de papéis da apresentação aprovada em 15/12/2026 (`/para-construtoras`).
 *
 * Vistorias, chaves, manual e garantias são da construtora: a Semog não assume
 * nem intermedeia. Não recolocar esses serviços no texto.
 */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const incorporadoras: PageData = {
  slug: 'incorporadoras',
  // Rótulo administrativo real no Payload (confirmado via GET /api/pages).
  title: 'Para Incorporadoras',
  meta: {
    title: 'Implantação de Condomínios para Incorporadoras | Semog',
    description:
      'A Semog implanta o condomínio da sua incorporadora da planta à primeira assembleia, protegendo a entrega, o cliente final e a sua marca.',
  },
  layout: [
    // `.page-hero`, `_reference/incorporadoras.html:50-70`: 80dvh, opacidade
    // 0.55, `background-position: center`, gradiente com parada
    // intermediária a 45%.
    {
      blockType: 'hero',
      headline: 'O condomínio nasce bem antes das chaves.',
      subhead:
        'A Semog implanta o condomínio da sua incorporadora da planta à primeira assembleia, protegendo a entrega, o cliente e a sua marca.',
      poster: img('incorporadoras.webp'),
      pageHeroOverlay: true,
      pageHeroMinHeight: '80dvh',
      pageHeroPosterOpacity: 0.85,
      pageHeroBgPosition: 'center',
      pageHeroGradient:
        'linear-gradient(180deg, rgba(5,8,26,0.5) 0%, rgba(10,16,46,0.3) 45%, var(--color-navy-900) 100%)',
      pageHeroHeadlineMaxWidth: '15ch',
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta' },
        { label: 'Quem faz o quê', href: '#quem-faz-o-que', variant: 'ghost' },
      ],
    },
    // `.argument`, `_reference/incorporadoras.html:72-79,204-216` —
    // `<em>` embutido reproduz o destaque em ice do ref.
    {
      blockType: 'wordsSection',
      variant: 'argument',
      text: 'Os primeiros doze meses do condomínio definem <em>como a sua marca será lembrada.</em>',
      sub: 'Com 35 anos administrando condomínios, a Semog prepara esse começo junto com você.',
    },
    {
      blockType: 'obraEtapas',
      title: 'Da planta à primeira assembleia.',
      titleAccent: 'primeira assembleia.',
      items: [
        {
          icone: ['M3 3v18h18', 'M7 15l4-6 4 3 5-8'],
          title: 'Previsão orçamentária ainda na planta',
          text: 'Calculamos a taxa realista antes do lançamento. Sua equipe de vendas divulga um número que se sustenta.',
          tags: ['Estudo de custos', 'Dimensionamento de equipe', 'Benchmark regional'],
        },
        {
          icone: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z', 'M14 2v6h6'],
          title: 'Convenção e regimento sob medida',
          text: 'Com um escritório de advocacia parceiro, preparamos os documentos conforme o empreendimento e o memorial.',
          tags: ['Suporte jurídico com parceiro', 'Registro em cartório'],
        },
        {
          icone: [
            'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2',
            'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
            'M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
          ],
          title: 'Assembleia de instalação conduzida',
          text: 'Eleição do síndico, aprovação da previsão e posse da administração, sem tumulto e com tudo em ata.',
          tags: ['Convocação legal', 'Condução profissional', 'CNPJ do condomínio'],
        },
        {
          icone: [
            'M21 10H3M16 2v4M8 2v4M5 6h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
          ],
          title: 'Tudo pronto para o primeiro morador',
          text: 'Enquanto a sua equipe entrega as chaves, a Semog contrata o pessoal, implanta a portaria e coloca as áreas comuns em operação.',
          tags: ['Portaria', 'Implantação de equipe', 'Cadastro dos moradores'],
        },
        {
          icone: ['M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6Z', 'm9 12 2 2 4-4'],
          title: 'Padrão de entrega conservado',
          text: 'Com o síndico, planejamos as manutenções do ano. O prédio bem cuidado segue falando bem de quem construiu.',
          tags: ['Plano de manutenção', 'Serviços cotados', 'Moradores informados'],
        },
      ],
      note: 'Documentos e valores ilustrativos.',
    },
    {
      blockType: 'obraPapeis',
      title: 'Quem faz o quê, sem área cinzenta.',
      titleAccent: 'sem área cinzenta.',
      text: 'O que é da obra fica com a construtora. O que é do condomínio fica com a Semog.',
      lados: { construtora: 'cuida da obra', semog: 'cuida do condomínio' },
      fases: [
        {
          nome: 'Antes da entrega',
          construtora: ['Memorial de incorporação', 'Cronograma da obra', 'Aprovação dos avisos'],
          semog: ['Previsão orçamentária', 'Convenção e regimento', 'Convocação da assembleia'],
        },
        {
          nome: 'Na primeira assembleia',
          nota: 'Os condôminos elegem o síndico e aprovam o orçamento.',
          construtora: ['Presença na reunião', 'Dúvidas sobre a obra'],
          semog: ['Condução da pauta', 'Registro dos votos', 'Redação da ata'],
        },
        {
          nome: 'Na chegada dos moradores',
          construtora: ['Vistorias', 'Entrega das chaves', 'Manual do morador'],
          semog: ['CNPJ, conta e registros', 'Equipe e portaria', 'Cadastro e cobrança'],
        },
        {
          nome: 'Ao longo dos anos',
          construtora: ['Garantias da obra', 'Documentos do prédio'],
          semog: ['Plano de manutenção', 'Prestação de contas', 'Atendimento aos moradores'],
        },
      ],
      note: 'Escopo e cronograma são definidos na proposta. Prazos de cartórios, bancos e Receita Federal não dependem da Semog.',
      convite: { label: 'Ver a apresentação para construtoras', href: '/para-construtoras' },
    },
    {
      blockType: 'obraGanhos',
      title: 'O que a sua incorporadora ganha.',
      titleAccent: 'ganha.',
      image: img('recife-boa-viagem-hora-azul.webp'),
      principal: {
        title: 'Reputação protegida',
        text: 'Comprador satisfeito fala bem do empreendimento nas redes e para os amigos. É o melhor marketing do próximo lançamento.',
      },
      items: [
        {
          title: 'Time liberado para construir',
          text: 'Sua equipe para de responder sobre taxa de condomínio e volta a fazer o que sabe: entregar obra.',
        },
        {
          title: 'Números desde o dia zero',
          text: 'Previsão orçamentária auditável e prestação de contas digital desde a instalação.',
        },
      ],
      cidades: {
        title: 'Um parceiro em quatro praças',
        text: 'Onde você lançar, a mesma Semog implanta, com equipe local e padrão único de qualidade.',
        fotos: [
          { nome: 'Recife', image: img('recife-hora-azul.webp') },
          { nome: 'João Pessoa', image: img('joao-pessoa-hora-azul.webp') },
          { nome: 'Campina Grande', image: img('campina-grande-hora-azul.webp') },
          { nome: 'Belém', image: img('belem-hora-azul.webp') },
        ],
      },
    },
    // `.dev-quote`, `_reference/incorporadoras.html:125-136,311-317` —
    // `<em>` embutido reproduz o destaque em ice do ref.
    {
      blockType: 'devQuote',
      quote: 'Entregar a obra é metade. <em>A Semog entrega a convivência.</em>',
      cite: 'Filosofia do time de implantação Semog',
    },
    {
      blockType: 'propostaBand',
      variant: 'final',
      tipo: 'Incorporadora',
      creditos: [],
      title: 'Tem lançamento no radar?',
      titleAccent: 'no radar?',
      text: 'Conte sobre o empreendimento. A Semog responde em até 24 horas úteis.',
      levar: {
        title: 'Para a primeira conversa, ajuda ter:',
        items: [
          'Memorial de incorporação e quadro de áreas',
          'Número de unidades, torres e itens de lazer',
          'Previsão de entrega e de habite-se',
          'Minuta de convenção, se já existir',
        ],
      },
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
