/**
 * O que a Semog faz além da administração: Semog Experience, Café com Condomínio e Natal.
 * Fatos informados por Leandro em 31/12/2026 e pela landing `/experience`. Quando a data de um
 * evento sair, `proximo` passa a levar à inscrição.
 */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const eventos: PageData = {
  slug: 'eventos',
  title: 'Eventos',
  meta: {
    title: 'Eventos e ações da Semog | Semog Experience e Café com Condomínio',
    description:
      'Semog Experience em João Pessoa, Café com Condomínio em Belém e arrecadação de Natal: o que a Semog faz além de administrar condomínios.',
  },
  layout: [
    {
      blockType: 'eventos',
      title: 'A gente também se encontra fora do condomínio.',
      titleAccent: 'fora do condomínio.',
      text: 'Esporte, conversa e solidariedade nas cidades onde a Semog está.',
      video: {
        arquivo: img('experience-2025.mp4'),
        poster: img('experience-2025-poster.webp'),
        legenda: 'Semog Experience 2025, em João Pessoa',
        inicio: 10,
      },
      paineis: [
        {
          onde: 'João Pessoa',
          title: 'Semog Experience',
          text: 'Cada edição tem um formato. O encontro é sempre fora do condomínio.',
          tom: 'foto',
          image: img('joao-pessoa-hora-azul-larga.webp'),
          edicoes: [
            { ano: '2025', text: 'Campeonato de beach tennis' },
            { ano: '2026', text: 'Manhã de exercícios à beira-mar' },
          ],
          cta: { label: 'Ver a edição de 2026', href: '/experience' },
        },
        {
          onde: 'Belém',
          title: 'Café com Condomínio',
          text: 'Uma mesa, um café e a vida em condomínio como assunto. Já foram duas edições.',
          tom: 'foto',
          image: img('belem-hora-azul-larga.webp'),
        },
        {
          onde: 'No fim do ano',
          title: 'Natal para quem precisa',
          text: 'A Semog arrecada doações para levar o Natal a quem mais precisa.',
          tom: 'gelo',
        },
      ],
      proximo: {
        title: 'O próximo café já está nos planos.',
        titleAccent: 'já está nos planos.',
        text: 'A inscrição para o Café com Condomínio, em Belém, será feita aqui no site. A data ainda será divulgada.',
        cta: { label: 'Falar com a Semog', href: '/contato' },
        nota: 'Imagens das cidades ilustrativas, criadas com IA.',
      },
    },
  ],
}
