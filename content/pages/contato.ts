/** Conteúdo de "Contato" (slug `contato`). */
import type { PageData } from '@/types/content'
import { img } from '../media'
import { site } from '../site'

export const contato: PageData = {
  slug: 'contato',
  // Rótulo administrativo real no Payload (confirmado via GET /api/pages).
  title: 'Contato',
  meta: {
    title: 'Contato Semog: telefone e WhatsApp das quatro unidades',
    // Os telefones no próprio snippet: quem busca contato resolve na SERP, e
    // quem precisa do resto entra. A descrição anterior só repetia o título.
    // Números fiéis à `UNITS` de `src/lib/seo.ts` (mesma fonte do JSON-LD).
    description:
      'Recife (81) 3316-0265, João Pessoa (83) 3224-1228, Campina Grande (83) 3201-9039 e Belém (91) 3115-4700, de segunda a sexta, 8h às 18h.',
  },
  layout: [
    {
      blockType: 'hero',
      headline: 'Fale com gente que resolve.',
      poster: img('recife-hora-azul.webp'),
      pageHeroOverlay: true,
      pageHeroPosterOpacity: 1,
      pageHeroBgPosition: 'center 46%',
      pageHeroMinHeight: '74dvh',
      pageHeroPaddingBottom: 'clamp(7rem, 11vw, 10rem)',
      pageHeroHeadlineMaxWidth: '13ch',
      pageHeroGradient:
        'linear-gradient(180deg, rgba(5,8,26,0.45) 0%, rgba(5,8,26,0.1) 45%, rgba(10,16,46,0.82) 100%)',
    },
    {
      blockType: 'quickLinks',
      items: [
        {
          icon: 'whatsapp',
          title: 'WhatsApp',
          description: 'O caminho mais rápido.',
          value: '(11) 3003-4506',
          href: 'https://wa.me/551130034506',
          external: true,
        },
        {
          icon: 'email',
          title: 'E-mail',
          description: 'Para documentos e pedidos formais.',
          value: 'ola@semog.com.br',
          href: 'mailto:ola@semog.com.br',
        },
        {
          icon: 'document',
          title: 'Proposta',
          description: 'Retorno em até 24 horas úteis.',
          value: 'Solicitar proposta',
          href: '/proposta',
        },
      ],
    },
    {
      blockType: 'selfServe',
      title: 'Já é cliente? Resolva por aqui.',
      titleAccent: 'Resolva por aqui.',
      text: 'Escolha o assunto. No WhatsApp, a mensagem já vai escrita.',
      items: [
        {
          title: 'Segunda via de boleto',
          description: 'Na área do cliente',
          href: site.header.clientArea.href,
        },
        {
          title: 'Acordo para pagamento',
          description: 'Pelo WhatsApp',
          mensagem: 'Olá! Sou cliente e quero fazer um acordo para pagamento.',
        },
        {
          title: 'CND do condomínio',
          description: 'Pelo WhatsApp',
          mensagem: 'Olá! Sou cliente e preciso da certidão negativa de débitos.',
        },
        {
          title: 'Alteração de titularidade',
          description: 'Pelo WhatsApp',
          mensagem: 'Olá! Sou cliente e preciso alterar a titularidade da unidade.',
        },
        {
          title: 'Declaração de quitação',
          description: 'Pelo WhatsApp',
          mensagem: 'Olá! Sou cliente e preciso da declaração de quitação.',
        },
        {
          title: 'Reserva de áreas comuns',
          description: 'No aplicativo do condomínio',
          href: '/solucoes#aplicativo',
        },
      ],
    },
    {
      blockType: 'contactInfo',
      variant: 'units',
      title: 'As Semogs, de portas abertas.',
      titleAccent: 'de portas abertas.',
      text: 'Segunda a sexta, das 8h às 18h.',
      items: [
        {
          city: 'Semog Recife',
          uf: 'PE',
          address: 'R. Bartolomeu de Gusmão, 217, Madalena',
          phone: '(81) 3316-0265',
          mapsHref: 'https://maps.google.com/?q=Semog+Bartolomeu+de+Gusmao+217+Madalena+Recife',
          photo: img('recife-hora-azul.webp'),
        },
        {
          city: 'Semog João Pessoa',
          uf: 'PB',
          address: 'Av. Guarabira, 834, Manaíra',
          phone: '(83) 3224-1228',
          mapsHref: 'https://maps.google.com/?q=Semog+Guarabira+834+Manaira+Joao+Pessoa',
          photo: img('joao-pessoa-hora-azul.webp'),
        },
        {
          city: 'Semog Campina Grande',
          uf: 'PB',
          address: 'R. José Adnoste Roberto, 1001, Catolé',
          phone: '(83) 3201-9039',
          mapsHref: 'https://maps.google.com/?q=Semog+Jose+Adnoste+Roberto+1001+Catole+Campina+Grande',
          photo: img('campina-grande-hora-azul.webp'),
        },
        {
          city: 'Semog Belém',
          uf: 'PA',
          address: 'Av. Alcindo Cacela, 2351, Sl 201, Cremação',
          phone: '(91) 3115-4700',
          mapsHref: 'https://maps.google.com/?q=Semog+Alcindo+Cacela+2351+Cremacao+Belem',
          photo: img('belem-hora-azul.webp'),
        },
      ],
      creditos: [],
    },
    {
      blockType: 'formEmbed',
      formType: 'contato',
      title: 'Prefere escrever?',
      titleAccent: 'escrever?',
      text: 'Escolha o assunto e conte o que precisa.',
    },
  ],
}
