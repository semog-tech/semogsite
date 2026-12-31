/**
 * Conteúdo da Home — port fiel de `src/seed/home.ts` (fonte da verdade,
 * reflete produção). Ver o cabeçalho daquele arquivo pra contexto completo
 * do redesign (Plano 2, `redesign/02-home`): a home diverge deliberadamente
 * do `_reference/index.html` desde então (faixa de prova, stats em banda,
 * pilares em colunas, seção própria do aplicativo).
 */
import { CREDITOS_CIDADES } from '../creditos'
import type { PageData } from '@/types/content'
import { img } from '../media'

// Mesmo número usado em `src/seed/home.ts`/`pages.ts` — dígitos puros, ver `wa.me`.
const WHATSAPP_URL = 'https://wa.me/551130034506'

// A página `/aplicativo` só existe a partir do plano 03. Até lá, os links do
// app apontam para a âncora existente `.solucoes#aplicativo` (mesma do
// header) pra não caírem em 404. Trocar só esta linha quando `/aplicativo`
// for ao ar.
const APP_HREF = '/solucoes#aplicativo'

// O H1 era só o slogan (`Preocupe-se apenas<br>em morar.`, de
// `_reference/index.html:491`) e não dizia o que a Semog faz. Desde 25/11/2026
// abre com o serviço e mantém o slogan inteiro na segunda linha. O `\n` vira
// quebra de linha real em `src/motion/Chars.tsx`. O slogan segue sozinho no
// rodapé (`content/site.ts`), na imagem de compartilhamento e no JSON-LD.
const HERO_HEADLINE = 'Administração de condomínios\nPreocupe-se apenas\nem morar.'

export const home: PageData = {
  slug: 'home',
  // Rótulo administrativo real no Payload (confirmado via GET /api/pages) —
  // sem efeito prático aqui (JSON-LD da home é sempre Organization/WebSite, e
  // `meta.title` abaixo já cobre o `<title>`), mantido só por paridade de dado.
  title: 'Home',
  // Espelha `<title>`/meta description de `_reference/index.html` — o
  // `meta.title` tem prioridade sobre o rótulo administrativo "Home".
  meta: {
    title: 'Administradora de Condomínios no Nordeste | Semog, 35 anos',
    description:
      'Contas, manutenção e assembleias do condomínio em dia, em Recife, João Pessoa, Campina Grande e Belém. Desde 1991. Peça uma proposta.',
  },
  layout: [
    {
      blockType: 'hero',
      headline: HERO_HEADLINE,
      subhead: 'Você cuida da vida. A Semog cuida do condomínio.',
      background: 'videoSequence',
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta', variant: 'white' },
        { label: 'Conhecer o Semog One', href: '#semog-one', variant: 'glass' },
      ],
    },
    {
      blockType: 'wordsSection',
      text: 'Condomínio bem administrado é aquele que ninguém percebe. <em>A vida acontece dentro dele, e nós cuidamos de todo o resto.</em>',
    },
    {
      blockType: 'pillars',
      variant: 'columns',
      items: [
        {
          title: 'As contas fecham',
          text: 'Boletos emitidos, fornecedores pagos e cada despesa com o comprovante ao lado.',
        },
        {
          title: 'O prédio funciona',
          text: 'Manutenção planejada, equipe em ordem e cotações comparadas para o síndico escolher.',
        },
        {
          title: 'A assembleia decide',
          text: 'Convocação, votação e ata em ordem, para a decisão sair do papel.',
        },
      ],
    },
    {
      blockType: 'semogOne',
      title: 'O que faltava virou Semog One.',
      titleAccent: 'Semog One.',
      text: 'Trabalhamos com o Superlógica e criamos o Semog One para ir além dele. É uma solução exclusiva da Semog, feita ao lado de quem administra prédio todo dia, e já vem com a administração.',
      cta: { label: 'Ver o Semog One trabalhar', href: '/solucoes#semog-one' },
      cards: [
        {
          tela: 'ata',
          title: 'A votação termina. A ata já sabe o resultado.',
          text: 'Presença, votos e eleitos vão direto para o documento. Ninguém digita o placar de novo.',
        },
        {
          tela: 'assinatura',
          title: 'A assinatura acontece ali mesmo.',
          text: 'Ata, convocação, prestação de contas e contrato são assinados no portal da Semog.',
        },
        {
          tela: 'whatsapp',
          title: 'O condomínio chega pelo WhatsApp.',
          text: 'Boleto, convocação e comunicado vão para onde o morador já conversa.',
        },
        {
          tela: 'despesa',
          title: 'O comprovante encontra a despesa.',
          text: 'O sistema sugere a conta de cada pagamento, e uma pessoa da equipe confere.',
          link: { label: 'Conheça a prestação de contas', href: '/prestacao-de-contas-condominio' },
        },
        {
          tela: 'previsao',
          title: 'O orçamento chega explicado.',
          text: 'O síndico simula a taxa do ano antes de levar à assembleia.',
        },
      ],
      note: 'Telas ilustrativas, com dados fictícios.',
    },
    {
      // O escopo do ranking fica no título: ele compara clientes da
      // Superlógica, não o mercado brasileiro inteiro.
      blockType: 'reconhecimento',
      position: '5º',
      // Fundo da seção do aplicativo, que vem logo abaixo.
      passagem: '#f2f4f9',
      title: 'lugar entre mais de 3\u00a0mil administradoras.',
      titleAccent: 'mil administradoras.',
      text: 'É a posição da Semog no ranking 2026/27 da Superlógica, que compara as administradoras clientes da plataforma. São três ciclos seguidos entre as 20 primeiras.',
      image: img('g20-next-2026-02.webp'),
      cta: { label: 'Ver como foi o evento', href: '/blog/g20-superlogica-next-2026' },
    },
    {
      blockType: 'appShowcase',
      title: 'O prédio inteiro no seu bolso.',
      titleAccent: 'no seu bolso.',
      text: 'Boleto, reserva, assembleia, encomenda e portaria. O morador resolve sozinho, sem ligar para a administradora.',
      features: [
        {
          tela: 'inicio',
          title: 'Boleto do mês',
          description: 'A taxa aparece na primeira tela, com pagamento e 2ª via.',
        },
        {
          tela: 'encomenda',
          title: 'Encomendas',
          description: 'Aviso de chegada e código para retirar na portaria.',
        },
        {
          tela: 'gestao',
          title: 'Gestão do síndico',
          description: 'Reservas, acessos, avisos e portaria no mesmo lugar.',
        },
        {
          tela: 'perfil',
          title: 'Acesso seguro',
          description: 'Rosto, celular, CPF e e-mail validados pelo próprio aplicativo.',
        },
      ],
      rating: { score: '4,8', label: '1.133 avaliações na App Store e no Google Play' },
      stores: {
        appStore: 'https://apps.apple.com/br/app/semog-condom%C3%ADnios/id6504202916',
        playStore: 'https://play.google.com/store/apps/details?id=br.com.semog',
      },
      cta: { label: 'Conhecer o app', href: APP_HREF },
    },
    {
      blockType: 'cities',
      title: 'Perto de onde você mora.',
      titleAccent: 'você mora.',
      items: [
        {
          city: 'Recife',
          uf: 'Pernambuco',
          role: 'Unidade',
          href: '/administradora-de-condominios-recife',
          image: img('recife-hora-azul.webp'),
        },
        {
          city: 'João Pessoa',
          uf: 'Paraíba',
          role: 'Unidade',
          href: '/administradora-de-condominios-joao-pessoa',
          image: img('joao-pessoa-hora-azul.webp'),
        },
        {
          city: 'Campina Grande',
          uf: 'Paraíba',
          role: 'Unidade',
          href: '/administradora-de-condominios-campina-grande',
          image: img('campina-grande-hora-azul.webp'),
        },
        {
          city: 'Belém',
          uf: 'Pará',
          role: 'Unidade',
          href: '/administradora-de-condominios-belem',
          image: img('belem-hora-azul.webp'),
        },
      ],
    },
    {
      // O formulário fecha a página. Os botões da abertura levam direto a ele,
      // porque pouca gente rola até o fim (GA4, jul/2026: 6% chegam a 90%).
      blockType: 'propostaBand',
      variant: 'final',
      creditos: CREDITOS_CIDADES,
      image: img('hero-towers.webp'),
      title: 'Agora é a sua vez de só morar.',
      titleAccent: 'só morar.',
      text: 'Conte como é o seu condomínio. A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: WHATSAPP_URL },
      // Fixo da matriz, o mesmo que o JSON-LD da home declara em `telephone`.
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
