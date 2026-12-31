/**
 * Conteúdo de "Soluções" (slug `solucoes`). Os serviços vêm primeiro, em lista
 * curta, e o Semog One é o centro da página: um filme guiado pela rolagem e três
 * demonstrações de mexer (`src/blocks/Solucoes`).
 *
 * O envio por WhatsApp (API oficial da Meta) e a gestão de manutenção são
 * cobrados à parte; documentos e contratos, não. Por isso o texto
 * fala em "condomínios com o serviço", nunca em algo incluído para todos.
 *
 * O sistema também tem voto secreto, em que só o placar aparece; por isso "quem
 * votou e como" vem sempre preso à votação aberta.
 */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const solucoes: PageData = {
  slug: 'solucoes',
  title: 'Soluções',
  meta: {
    title: 'Soluções para Condomínios: gestão completa | Semog',
    description:
      'Finanças, contabilidade, equipe, assembleias e manutenção do condomínio, com o Semog One: votação, ata, assinatura e prestação de contas digitais.',
  },
  layout: [
    {
      blockType: 'solucoesAbertura',
      headline: ['Soluções para condomínios.', 'O trabalho é nosso.', 'A decisão é sua.'],
      text: 'Contas, equipe, manutenção e assembleia chegam ao síndico já organizadas, prontas para decidir.',
      pedidos: [
        { assunto: 'Boletos do mês', resolvido: 'Emitidos' },
        { assunto: 'Portão com defeito', resolvido: 'Três cotações prontas' },
        { assunto: 'Folha da equipe', resolvido: 'Paga' },
        { assunto: 'Assembleia', resolvido: 'Convocada' },
        { assunto: 'Conta de energia', resolvido: 'Comprovante anexado' },
        { assunto: 'Prestação de contas', resolvido: 'Pronta para assinar' },
      ],
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta', variant: 'white' },
        { label: 'Ver o Semog One', href: '#semog-one', variant: 'glass' },
      ],
    },
    {
      blockType: 'solucoesServicos',
      title: 'O que sai da sua mesa.',
      titleAccent: 'sua mesa.',
      items: [
        {
          title: 'Finanças',
          text: 'Boletos, cobrança, pagamento de fornecedores e previsão orçamentária.',
        },
        {
          title: 'Contabilidade',
          text: 'Cada despesa no lugar certo, com o comprovante ao lado.',
        },
        {
          title: 'Equipe',
          text: 'Folha de pagamento e departamento pessoal dos funcionários do condomínio.',
        },
        {
          title: 'Assembleias',
          text: 'Convocação, votação e ata, presencial ou virtual.',
        },
        {
          title: 'Manutenção',
          text: 'Preventivas em dia e cotações comparadas para o síndico escolher.',
        },
        {
          title: 'Jurídico',
          text: 'Apoio de escritório parceiro quando o assunto pede advogado.',
        },
      ],
    },
    {
      blockType: 'solucoesFilme',
      title: 'Veja o Semog One trabalhar.',
      titleAccent: 'Semog One trabalhar.',
      text: 'É o sistema que a nossa equipe criou para ir além do Superlógica. Só a Semog tem, e ele já vem com a administração. Acompanhe uma assembleia do começo ao fim.',
      passos: [
        {
          title: 'A convocação sai pronta.',
          text: 'Data, local e pauta entram uma vez só. O documento é montado e assinado ali mesmo.',
        },
        {
          title: 'Ela chega a cada unidade.',
          text: 'Por e-mail e, nos condomínios com o serviço, também pelo WhatsApp.',
        },
        {
          title: 'Para votar, basta o link.',
          text: 'A pessoa confirma um código no e-mail e já está dentro. Não baixa aplicativo nem cria conta.',
        },
        {
          title: 'Todo mundo acompanha.',
          text: 'Na votação aberta, o mesmo link mostra quem votou, como votou e o resultado se formando.',
        },
        {
          title: 'O resultado vira ata.',
          text: 'O placar entra travado no documento. Ninguém digita de novo, ninguém erra a conta.',
        },
        {
          title: 'E a ata termina assinada.',
          text: 'Presidente e secretário assinam no portal da Semog, sem imprimir nada.',
        },
      ],
      oficinas: [
        {
          demo: 'previsao',
          title: 'A previsão chega pronta para apresentar.',
          text: 'A IA analisa o ano do condomínio, o síndico simula com o valor de cada unidade na hora, e o sistema monta a apresentação da assembleia.',
          dica: 'Toque em cada etapa e simule.',
        },
        {
          demo: 'contas',
          anchor: 'prestacao',
          title: 'Uma prestação que ajuda a decidir.',
          text: 'Leituras e resumos mostram ao síndico o que merece atenção. Cada prestação passa por auditoria, guarda as versões e leva o parecer assinado.',
          dica: 'Veja por dentro.',
          link: { label: 'Conheça a prestação de contas', href: '/prestacao-de-contas-condominio' },
        },
        {
          demo: 'recados',
          title: 'O condomínio cabe na conversa.',
          text: 'Boleto, convocação, ata e pedido de assinatura chegam pelo WhatsApp, pela API oficial da Meta. É um serviço contratado à parte.',
          dica: 'Escolha uma mensagem.',
        },
      ],
      note: 'Demonstrações ilustrativas, com dados fictícios.',
      novidades: {
        title: 'E tem mais chegando em 2027.',
        items: [
          {
            cena: 'contratos',
            title: 'Gestão de documentos e contratos',
            text: 'Cada contrato vai mostrar o índice de reajuste, a data de renovação e se ela é automática. Os documentos do condomínio ficam no mesmo lugar, sem custo à parte.',
          },
          {
            cena: 'manutencao',
            title: 'Gestão de manutenção',
            text: 'As manutenções obrigatórias vão formar um plano, com o calendário à vista. Cada serviço guarda fotos, nota fiscal e contrato, aparece detalhado na prestação do mês e entra na apresentação da assembleia anual (AGO), com tudo o que foi feito no ano. Será contratada à parte.',
          },
        ],
        note: 'Telas ilustrativas, com dados fictícios. Lançamento previsto para 2027.',
      },
    },
    {
      blockType: 'appShowcase',
      anchor: 'aplicativo',
      title: 'E o morador resolve pelo app.',
      titleAccent: 'pelo app.',
      text: 'Boleto, reserva, assembleia, encomenda e portaria no celular, sem ligar para a administradora.',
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
    },
    {
      blockType: 'solucoesPublicos',
      convite: { label: 'Ver a apresentação para condomínios', href: '/para-condominios' },
      title: 'Cada condomínio tem o seu jeito.',
      titleAccent: 'o seu jeito.',
      image: img('recife-boa-viagem-hora-azul.webp'),
      items: [
        {
          anchor: 'residenciais',
          title: 'Residenciais',
          text: 'Para o prédio funcionar sem o morador precisar pensar nele.',
          lista: ['Boletos e cobrança', 'Equipe e folha', 'Manutenção preventiva', 'Assembleias'],
        },
        {
          anchor: 'comerciais',
          title: 'Comerciais',
          text: 'Para empresas que precisam prever custos e controlar contratos.',
          lista: [
            'Rateios e provisões',
            'Gestão de contratos',
            'Relatórios gerenciais',
            'Previsão orçamentária',
          ],
        },
        {
          anchor: 'associacoes',
          title: 'Associações',
          text: 'Para loteamentos e associações de moradores, com regras e receitas próprias.',
          lista: ['Contribuições', 'Estatuto e conselho', 'Prestação de contas', 'Assembleias'],
        },
      ],
    },
    {
      blockType: 'faq',
      title: 'Perguntas frequentes.',
      items: [
        {
          question: 'Em que a Semog assessora o condomínio?',
          answer:
            'Auxiliamos na gestão financeira, na contabilidade, no departamento pessoal, nas assembleias e na manutenção de condomínios residenciais, comerciais e associações. A administração cabe ao síndico, que decide e responde pelo condomínio; a Semog assessora e executa.',
        },
        {
          question: 'O que é o Semog One?',
          answer:
            'É o sistema criado pela equipe própria de desenvolvimento da Semog, lançado em 2026. Ele trabalha junto com o Superlógica e cuida do que faltava nele: votação por link que vira ata, assinatura no portal, previsão orçamentária com análise por IA e prestação de contas com auditoria. Não é vendido à parte: vem com a administração.',
        },
        {
          question: 'Precisa baixar aplicativo para votar na assembleia?',
          answer:
            'Não. Cada unidade recebe um link, confirma um código enviado por e-mail e vota ali mesmo, sem criar conta. Na votação aberta, o link também mostra quem votou e como. Quando a votação é secreta, aparece só o resultado.',
        },
        {
          question: 'Como funciona a prestação de contas digital?',
          answer:
            'Cada lançamento traz o documento anexado, e resumos mostram ao síndico o que merece atenção. A prestação passa por auditoria antes de ser publicada, guarda o histórico de versões e leva o parecer assinado.',
        },
        {
          question: 'Em quais cidades a Semog atua?',
          answer:
            'Temos Unidades em Recife (PE), João Pessoa (PB), Campina Grande (PB) e Belém (PA), com equipe local em cada cidade.',
        },
        {
          question: 'Como migrar meu condomínio para a Semog?',
          answer:
            'Nossa equipe conduz a transição: conferência dos documentos, comunicação aos condôminos e migração dos dados, sem interromper a operação do condomínio.',
        },
      ],
    },
    {
      blockType: 'propostaBand',
      variant: 'final',
      creditos: [],
      title: 'Conte o que o seu condomínio precisa.',
      titleAccent: 'condomínio precisa.',
      text: 'A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
