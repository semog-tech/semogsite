/** Conteúdo de "Proposta" (slug `proposta`), o destino do botão do menu. */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const proposta: PageData = {
  slug: 'proposta',
  title: 'Solicitar Proposta',
  meta: {
    // Esta é uma das páginas que o Google exibe como sitelink da marca — o
    // título aqui é o texto do próprio sitelink, e quanto mais direto, melhor.
    title: 'Proposta para o seu condomínio em até 24h | Semog',
    description:
      'Dois minutos de formulário e a equipe comercial responde com escopo e valores para o porte do seu condomínio. Sem compromisso.',
  },
  layout: [
    {
      blockType: 'propostaAbertura',
      imagem: img('joao-pessoa-hora-azul-larga.webp'),
      title: 'Vamos falar do seu condomínio?',
      titleAccent: 'do seu condomínio?',
      text: 'Conte como ele é hoje. A resposta chega em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
      formTitle: 'Peça a sua proposta.',
      formText: 'Leva dois minutos e não tem compromisso.',
      passosTitle: 'E depois que você envia?',
      passosAccent: 'você envia?',
    },
  ],
}
