/** Administração de condomínios: a página do serviço principal. Blocos em `src/blocks/Servico`. */
import type { PageData } from '@/types/content'
import { img } from '../media'

export const administracaoDeCondominios: PageData = {
  slug: 'administracao-de-condominios',
  // Rótulo administrativo real no Payload (confirmado via GET /api/pages) —
  // fallback de `<title>`/nome do breadcrumb quando `meta.title` está vazio.
  title: 'Administração de condomínios',
  meta: {
    title: 'Administração de Condomínios: tudo em um contrato | Semog',
    description:
      'Financeiro, cobrança, contabilidade, folha e prestação de contas digital num contrato só, com a equipe da Semog ao lado do síndico.',
  },
  layout: [
    {
      blockType: 'servicoAbertura',
      title: 'Administração de condomínios, por inteiro.',
      titleAccent: 'por inteiro.',
      text: 'Do boleto à assembleia, a Semog executa e o síndico decide.',
      image: img('joao-pessoa-hora-azul-larga.webp'),
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta', variant: 'white' },
        { label: 'Ver a apresentação', href: '/para-condominios', variant: 'glass' },
      ],
    },
    {
      blockType: 'servicoMes',
      title: 'Um mês sem correr atrás.',
      titleAccent: 'sem correr atrás.',
      items: [
        {
          title: 'Os boletos saem.',
          text: 'E a 2ª via fica no aplicativo, a qualquer hora.',
          quem: 'semog',
          dias: [1, 2, 3],
        },
        {
          title: 'As contas são pagas.',
          text: 'Folha, encargos e fornecedores, cada um com o comprovante.',
          quem: 'semog',
          dias: [5, 6, 7, 10],
        },
        {
          title: 'O elevador pede conserto.',
          text: 'As cotações chegam lado a lado. Você escolhe.',
          quem: 'sindico',
          dias: [13],
        },
        {
          title: 'Quem atrasou é lembrado.',
          text: 'A cobrança é acompanhada, dentro da lei e com respeito.',
          quem: 'semog',
          dias: [16, 17, 18, 21],
        },
        {
          title: 'O mês fecha explicado.',
          text: 'As contas chegam com os documentos. Você confere e assina.',
          quem: 'sindico',
          dias: [30],
        },
      ],
      note: 'Calendário ilustrativo. As datas seguem o contrato de cada condomínio.',
    },
    {
      blockType: 'servicoMosaico',
      title: 'Tudo em um só contrato.',
      titleAccent: 'um só contrato.',
      items: [
        { title: 'Gestão financeira', text: 'Boletos, contas a pagar, fluxo de caixa e previsão orçamentária.' },
        { title: 'Cobrança', text: 'Inadimplência acompanhada mês a mês.' },
        { title: 'Prestação de contas', text: 'Digital, com o documento em cada lançamento.', link: { label: 'Veja como funciona', href: '/prestacao-de-contas-condominio' } },
        { title: 'Departamento pessoal', text: 'Folha, férias e encargos da equipe do condomínio.' },
        { title: 'Assembleias', text: 'Convocação, votação por link e ata, presencial ou online.' },
        { title: 'Manutenção', text: 'Preventivas em dia e cotações comparadas.' },
        { title: 'Seguros', text: 'Cotação e renovação do seguro do condomínio.' },
        { title: 'Jurídico', text: 'Apoio de escritório de advocacia parceiro.' },
        { title: 'Atendimento', text: 'Aplicativo, WhatsApp e a equipe da sua Unidade.' },
      ],
    },
    {
      blockType: 'servicoPreco',
      title: 'Quanto custa uma administradora?',
      titleAccent: 'uma administradora?',
      text: 'Depende do porte e do que o condomínio precisa. A Semog olha o seu caso e envia, em até 24 horas úteis, uma proposta com tudo discriminado.',
      cta: { label: 'Solicitar proposta', href: '#proposta' },
      listTitle: 'Pergunte a qualquer uma. Inclusive a nós.',
      items: [
        'Há quanto tempo atua?',
        'Cada despesa mostra o documento?',
        'O morador consegue usar o aplicativo?',
        'Como é feita a cobrança de quem atrasa?',
        'Quem atende o síndico pode decidir?',
        'Está regular nos órgãos do setor?',
      ],
    },
    {
      blockType: 'faq',
      title: 'Perguntas frequentes.',
      items: [
        {
          question: 'O que faz uma administradora de condomínios?',
          answer:
            'Ela auxilia o condomínio em toda a operação: finanças e cobrança, contabilidade e prestação de contas, departamento pessoal, assembleias, fornecedores, manutenção e seguros. O síndico continua decidindo; a administradora prepara e executa.',
        },
        {
          question: 'Quanto custa contratar?',
          answer:
            'Depende do porte e do escopo. A Semog envia uma proposta em até 24 horas úteis, sem compromisso, com a taxa de administração, os serviços incluídos e o que é opcional.',
        },
        {
          question: 'Como escolher a administradora certa?',
          answer:
            'Compare tempo de mercado, transparência da prestação de contas, tecnologia para o morador e estrutura de cobrança. Converse com clientes atuais e peça uma proposta detalhada por escrito.',
        },
        {
          question: 'Trocar de administradora dá trabalho?',
          answer:
            'A Semog conduz a mudança. Aprovada a troca em assembleia, nossa equipe cuida dos documentos, da comunicação aos moradores e da transição financeira, sem parar boletos nem pagamentos.',
        },
        {
          question: 'A Semog atende o meu tipo de condomínio?',
          answer:
            'Atendemos condomínios residenciais, comerciais, mistos e associações de moradores, com Unidades em Recife, João Pessoa, Campina Grande e Belém. Para incorporadoras, implantamos o condomínio da planta à primeira assembleia.',
        },
      ],
    },
    {
      blockType: 'propostaBand',
      variant: 'final',
      creditos: [],
      title: 'Vamos cuidar do seu condomínio?',
      titleAccent: 'do seu condomínio?',
      text: 'A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
