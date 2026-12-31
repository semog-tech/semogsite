/** Prestação de contas: o que o condomínio recebe todo mês. Blocos em `src/blocks/Servico`. */
import type { PageData } from '@/types/content'

export const prestacaoDeContasCondominio: PageData = {
  slug: 'prestacao-de-contas-condominio',
  title: 'Prestação de contas de condomínio',
  meta: {
    title: 'Prestação de Contas de Condomínio: o que exigir | Semog',
    description:
      'Balancete com nota e comprovante em cada lançamento, gráficos que o condômino entende e assinatura digital do síndico e do conselho.',
  },
  layout: [
    {
      blockType: 'servicoAbertura',
      title: 'Prestação de contas que qualquer um entende.',
      titleAccent: 'qualquer um entende.',
      text: 'Toda despesa do condomínio com o seu documento. Toque em uma e veja.',
      despesas: {
        title: 'Despesas do mês',
        items: [
          { nome: 'Manutenção do elevador', valor: 'R$ 1.480,00', documento: 'Nota fiscal', fornecedor: 'Empresa de elevadores' },
          { nome: 'Conta de energia', valor: 'R$ 3.912,40', documento: 'Fatura', fornecedor: 'Concessionária de energia' },
          { nome: 'Material de limpeza', valor: 'R$ 638,90', documento: 'Nota fiscal', fornecedor: 'Loja de materiais' },
          { nome: 'Jardinagem', valor: 'R$ 720,00', documento: 'Recibo', fornecedor: 'Serviço de jardinagem' },
        ],
        note: 'Exemplo com dados fictícios.',
      },
      ctas: [
        { label: 'Solicitar proposta', href: '#proposta', variant: 'white' },
        { label: 'Ver no Semog One', href: '/solucoes#prestacao', variant: 'glass' },
      ],
    },
    {
      blockType: 'servicoComparador',
      title: 'O mesmo mês, de dois jeitos.',
      titleAccent: 'de dois jeitos.',
      antes: 'No comum, siglas e um saldo no fim. Quem quer a nota, pede e espera.',
      depois: 'Na Semog, gráficos claros e a nota ao lado. O morador abre quando quiser.',
      note: 'Arraste para comparar. Balancetes ilustrativos, com dados fictícios.',
    },
    {
      blockType: 'servicoMosaico',
      title: 'O que chega todo mês.',
      titleAccent: 'todo mês.',
      items: [
        { title: 'Receitas e despesas', text: 'Data, fornecedor e documento em cada linha.' },
        { title: 'Previsto e realizado', text: 'O gasto ao lado do orçamento aprovado.' },
        { title: 'Conciliação', text: 'O extrato do banco conferido com o que foi lançado.' },
        { title: 'Fundo de reserva', text: 'Quanto entrou, quanto saiu e quanto tem.' },
        { title: 'Inadimplência', text: 'O que falta receber e em que pé está a cobrança.' },
        { title: 'Assinatura', text: 'Síndico e conselho aprovam ali mesmo, com data.' },
      ],
    },
    {
      blockType: 'servicoPassos',
      title: 'Do lançamento à assinatura.',
      titleAccent: 'à assinatura.',
      items: [
        { title: 'Durante o mês', text: 'Cada pagamento entra já com a nota.' },
        { title: 'Na virada', text: 'A equipe concilia o banco e passa a auditoria.' },
        { title: 'Na revisão', text: 'Síndico e conselho conferem e assinam.' },
        { title: 'No aplicativo', text: 'O morador consulta quando quiser.' },
      ],
    },
    {
      blockType: 'faq',
      title: 'Perguntas frequentes.',
      items: [
        {
          question: 'Com que frequência o condomínio recebe a prestação de contas?',
          answer:
            'Todo mês. O balancete é fechado, vai para a revisão do síndico e do conselho e, depois de aprovado, fica no aplicativo para qualquer condômino consultar.',
        },
        {
          question: 'Quem aprova o balancete?',
          answer:
            'O síndico e o conselho fiscal, com assinatura digital. A prestação anual continua indo à assembleia, como manda a convenção. A diferença é que ela chega já conferida, mês a mês.',
        },
        {
          question: 'Qualquer condômino pode ver os documentos?',
          answer:
            'Sim. Notas, comprovantes e extratos ficam anexados a cada lançamento e disponíveis no aplicativo, sem precisar pedir à administradora nem ao síndico.',
        },
        {
          question: 'A Semog decide como o dinheiro do condomínio é gasto?',
          answer:
            'Não. As decisões são do síndico e da assembleia, dentro do orçamento aprovado. A Semog auxilia na execução, no registro e na comprovação de cada movimento.',
        },
        {
          question: 'E se o conselho encontrar um lançamento errado?',
          answer:
            'Ele aponta na própria revisão, antes de assinar. A correção é feita, o balancete volta para conferência e o histórico de versões fica guardado.',
        },
        {
          question: 'Isso vale para condomínio de qualquer tamanho?',
          answer:
            'Vale. O padrão é o mesmo para prédios pequenos, condomínios grandes e associações de moradores.',
        },
      ],
    },
    {
      blockType: 'propostaBand',
      variant: 'final',
      creditos: [],
      title: 'Conta clara, assembleia tranquila.',
      titleAccent: 'assembleia tranquila.',
      text: 'Conte como é o seu condomínio. A Unidade mais próxima responde em até 24 horas úteis.',
      whatsapp: { label: 'Falar no WhatsApp', href: 'https://wa.me/551130034506' },
      phone: { label: '(81) 3316-0265', href: 'tel:+558133160265' },
    },
  ],
}
