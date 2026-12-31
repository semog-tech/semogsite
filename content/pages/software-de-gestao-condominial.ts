/** Software de gestão: por que o Semog One vem com a administração. Blocos em `src/blocks/Servico`. */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const softwareDeGestaoCondominial: PageData = {
  slug: 'software-de-gestao-condominial',
  title: 'Software de gestão condominial',
  meta: {
    title: 'Software de Gestão Condominial: vale comprar? | Semog',
    description:
      'O Semog One já vem com a administração: financeiro, cobrança, assembleias e documentos numa tela, sem licença nem implantação.',
  },
  layout: [
    {
      blockType: 'servicoAbertura',
      title: 'Software de gestão condominial que já vem com quem opera.',
      titleAccent: 'com quem opera.',
      text: 'O Semog One faz parte da administração. O síndico acompanha, aprova e decide.',
      image: img('belem-hora-azul-larga.webp'),
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta', variant: 'white' },
        { label: 'Ver o Semog One trabalhar', href: '/solucoes#semog-one', variant: 'glass' },
      ],
    },
    {
      blockType: 'servicoRiscado',
      title: 'Quem compra um sistema leva junto:',
      items: ['Licença', 'Implantação', 'Treinamento', 'Alguém para operar'],
      end: 'Com a Semog, isso é com a gente.',
      endAccent: 'isso é com a gente.',
      text: 'O Semog One não é vendido à parte. Ele vem no contrato de administração.',
    },
    {
      blockType: 'semogOne',
      title: 'Feito por quem administra condomínio.',
      titleAccent: 'administra condomínio.',
      text: 'Criado pela nossa equipe de desenvolvimento para trabalhar junto com o Superlógica.',
      cta: { label: 'Conhecer por dentro', href: '/solucoes#semog-one' },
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
      blockType: 'appShowcase',
      title: 'E o morador resolve pelo app.',
      titleAccent: 'pelo app.',
      text: 'Boleto, reserva, assembleia, encomenda e portaria no celular.',
      rating: { score: '4,8', label: '1.133 avaliações na App Store e no Google Play' },
      stores: {
        appStore: 'https://apps.apple.com/br/app/semog-condom%C3%ADnios/id6504202916',
        playStore: 'https://play.google.com/store/apps/details?id=br.com.semog',
      },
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
    },
    {
      blockType: 'faq',
      title: 'Perguntas frequentes.',
      items: [
        {
          question: 'Dá para contratar só o Semog One, sem a administração?',
          answer:
            'Não. O Semog One não é vendido como software: ele faz parte do serviço de administração de condomínios. São contratados separadamente o envio pelo WhatsApp e, quando for lançada, a gestão de manutenção.',
        },
        {
          question: 'O condomínio paga pela plataforma?',
          answer:
            'Não há licença, implantação nem mensalidade de sistema. A tecnologia faz parte do contrato de administração.',
        },
        {
          question: 'Quem opera o sistema no dia a dia?',
          answer:
            'A equipe da Semog. O síndico e o conselho acompanham, aprovam e consultam; lançar, conciliar e cobrar é trabalho nosso.',
        },
        {
          question: 'E se o condomínio já usa outro sistema?',
          answer:
            'Nossa equipe faz a migração na entrada, com o histórico financeiro e os documentos.',
        },
        {
          question: 'O que vem por aí?',
          answer:
            'Para 2027 estão previstas a gestão de documentos e contratos, sem custo à parte, e a gestão de manutenção, que será contratada separadamente.',
        },
        {
          question: 'O morador precisa aprender a usar alguma coisa?',
          answer:
            'Só o aplicativo, com boleto, reserva, assembleia e encomenda. Para votar na assembleia, basta o link recebido e um código por e-mail.',
        },
      ],
    },
    {
      blockType: 'propostaBand',
      variant: 'final',
      creditos: [],
      title: 'Menos sistema. Mais tempo.',
      titleAccent: 'Mais tempo.',
      text: 'Conte como é o seu condomínio. A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
