// PDF para construtoras e incorporadoras, do projeto à vida do condomínio.
import { ico, seta, rodape, t, caixa, pontos, fundoFoto, unidades, numeros } from './lib.mjs'
import { arte, peca, T } from './arte.mjs'

const COL = (i) => 112 + i * 436
const CANTO_LINHA = 'border-radius:28px;'

const slides = [
  {
    nome: 'Capa',
    cls: 'bg-foto',
    html: (c) =>
      fundoFoto(c, 'campina-grande-hora-azul-larga') +
      `<div class="logo" style="left:112px;top:96px;width:236px;height:38px">${c.logoBranco}</div>` +
      t('h1', 'display', 112, 388, 1300, 'O condomínio<br>começa <b>antes</b><br>das chaves.') +
      t('p', 'lead', 112, 780, 960, 'A Semog planeja a taxa ainda na planta, conduz a assembleia de instalação e ajuda a conservar o padrão entregue.') +
      t('p', 'note', 112, 978, 650, `<a href="${c.urlApresentacao}">${c.enderecoApresentacao}</a>`),
  },
  {
    nome: 'A tese',
    cls: 'bg-deep',
    html: (c) =>
      arte(peca('cena-empreendimento-larga-etapa-1', 'noite', { x: 1050, y: 200, w: 780 })) +
      t('h2', 'state', 112, 290, 960, 'A experiência do comprador não termina na&nbsp;<b>escritura</b>.') +
      t('p', 'lead c-2', 112, 640, 900, 'Os primeiros meses do condomínio também falam pela marca que construiu o empreendimento.') +
      rodape(c),
  },
  {
    nome: 'O custo de um começo difícil',
    cls: 'bg-light',
    html: (c) =>
      t('h2', 'title', 112, 104, 1500, 'Três começos difíceis<br><b>que voltam para a construtora.</b>') +
      [
        ['taxa', 'Taxa que não se sustenta', 'O valor divulgado na venda precisa subir logo depois da entrega.'],
        ['tumulto', 'Assembleia tumultuada', 'Compradores chegam sem informação, a pauta não foi preparada e a ata é contestada.'],
        ['parado', 'Áreas comuns paradas', 'O morador chega antes da equipe, dos contratos e da manutenção.'],
      ]
        .map(([i, tit, txt], k) => {
          const x = 112 + k * 576
          return caixa('card', x, 296, 544, 452) + arte(peca('arte-' + i, 'claro', { x: x + 44, y: 322, w: 310 })) + t('h3', 'item', x + 44, 532, 460, tit) + t('p', 'small c-2', x + 44, 586, 456, txt)
        })
        .join('') +
      t('p', 'lead c-2', 112, 778, 1600, 'Nos três casos, a reclamação costuma chegar a quem construiu e vendeu.') +
      rodape(c),
  },
  {
    nome: 'A linha completa: antes, AGI, depois',
    cls: 'bg-deep',
    html: (c) => {
      const X = [112, 700, 1288]
      const fases = [
        ['Antes da entrega', 'Planejamento', ['Previsão orçamentária', 'Convenção e regimento', 'Plano de implantação']],
        ['Assembleia Geral de Instalação', 'AGI', ['Convocação e comunicação', 'Condução e votações', 'Ata e registros']],
        ['Depois da assembleia', 'Operação', ['Encaminhamentos da ata', 'Implantação administrativa', 'Conservação do padrão entregue']],
      ]
      return (
        t('h2', 'title', 112, 120, 1600, 'Da planta à operação:<br><b>uma linha só.</b>') +
        caixa('glass-strong', 652, 380, 560, 480) +
        caixa('line-h', 126, 499, 1668, 2) +
        fases
          .map(([qd, tit, itens], k) =>
            caixa('node', X[k], 486, 28, 28) + t('p', 'tag c-sky', X[k], 420, 500, qd) + t('h3', 'sub', X[k], 552, 480, `<b style="font-weight:500">${tit}</b>`) + pontos(X[k], 628, 500, itens, { passo: 56, extra: 'c-2' }),
          )
          .join('') +
        t('p', 'note c-3', 112, 900, 1400, 'Escopo e cronograma são definidos por empreendimento.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'Antes: orçamento ainda na planta',
    cls: 'bg-light',
    html: (c) => {
      return (
      arte(peca('cena-empreendimento-larga-etapa-2', 'claro', { x: 1010, y: 240, w: 850, vb: '70 1095 1045 610' }) + T(1022, 790, 'Esquema ilustrativo, sem valores.', 'a2')) +
      t('h2', 'title', 112, 104, 900, 'A taxa se sustenta quando<br><b>nasce de um orçamento.</b>') +
      t('p', 'lead c-2', 112, 378, 880, 'A previsão orçamentária é feita com o empreendimento ainda na planta.') +
      pontos(112, 512, 880, ['Estudo dos custos de operação do empreendimento', 'Dimensionamento de equipe e de contratos', 'Referências de condomínios da região'], { passo: 60 }) +
      caixa('card-deep', 112, 716, 880, 132, 'border-radius:28px') +
      t('p', 'body on-dark', 156, 740, 800, 'A equipe de vendas passa a divulgar um valor com memória de cálculo.') +
      t('p', 'note c-3', 112, 876, 880, 'A previsão é uma estimativa técnica. O orçamento do condomínio é aprovado em assembleia.') +
      rodape(c)
      )
    },
  },
  {
    nome: 'Antes: regras e plano de implantação',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 120, 1600, 'Regras e plano prontos<br><b>antes do primeiro morador.</b>') +
      [
        ['justica', 'Convenção e regimento interno', ['Coordenados com escritório de advocacia parceiro', 'Alinhados ao memorial de incorporação', 'Adequados ao perfil do empreendimento']],
        ['calendario', 'Plano de implantação', ['Dimensionamento e contratação da equipe', 'Portaria e áreas comuns prontas para operar', 'Cadastro dos condôminos e primeira cobrança']],
      ]
        .map(([i, tit, itens], k) => {
          const x = 112 + k * 864
          return caixa('glass', x, 350, 832, 440) + ico(i, x + 48, 394, 56) + t('h3', 'item', x + 48, 476, 740, tit) + pontos(x + 48, 550, 740, itens, { passo: 62, extra: 'c-2' })
        })
        .join('') +
      t('p', 'note c-3', 112, 830, 1600, 'Registros em cartório seguem a orientação do escritório jurídico e os prazos de cada serventia.') +
      rodape(c),
  },
  {
    nome: 'AGI: o que é',
    cls: 'bg-deep',
    html: (c) =>
      arte(peca('cena-empreendimento-larga-etapa-3', 'noite', { x: 1348, y: 190, w: 460, vb: '95 2125 460 585' }) + T(1348, 826, 'Desenho ilustrativo', 'a2')) +
      t('h2', 'state', 112, 286, 1140, 'AGI: a assembleia em que o condomínio passa a <b>se&nbsp;governar</b>.') +
      t('p', 'lead', 112, 650, 1000, 'Os condôminos instalam o condomínio, elegem o síndico e aprovam o primeiro orçamento.') +
      rodape(c),
  },
  {
    nome: 'AGI: preparação',
    cls: 'bg-light',
    html: (c) =>
      t('h2', 'title', 112, 104, 1500, 'Uma AGI tranquila se decide<br><b>antes da sala.</b>') +
      [
        ['megafone', 'Convocação', 'Todos os compradores convocados formalmente, com antecedência e pauta clara.'],
        ['documento', 'Documentos', 'Convenção, regimento e previsão orçamentária prontos para leitura.'],
        ['conversa', 'Comunicação', 'Compradores informados antes: o que será votado e por quê.'],
        ['pessoas', 'Eleição', 'Orientação sobre os cargos de síndico, subsíndico e conselho.'],
        ['calendario', 'Logística', 'Local, lista de presença, procurações e formato da votação.'],
      ]
        .map(([i, tit, txt], k) => {
          const y = 322 + k * 116
          return caixa('card', 112, y, 1696, 96, CANTO_LINHA) + ico(i, 148, y + 24, 48) + t('h3', 'item', 224, y + 26, 380, tit) + t('p', 'small c-2', 620, y + 29, 1150, txt)
        })
        .join('') +
      rodape(c),
  },
  {
    nome: 'AGI: condução',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 120, 1500, 'Na sala, a ordem da pauta<br><b>sustenta a ata.</b>') +
      [
        'Instalação e verificação de quórum',
        'Convenção e regimento interno',
        'Eleição de síndico, subsíndico e conselho',
        'Previsão orçamentária e primeira taxa',
      ]
        .map((tit, k) => {
          const x = 112 + k * 354
          return caixa('glass', x, 370, 330, 300) + t('p', 'num c-sky', x + 32, 392, 120, String(k + 1), 'font-size:72px;line-height:80px;letter-spacing:-1px') + t('h3', 'item', x + 32, 488, 280, tit, 'font-weight:400') + seta(x + 333, 508, 20, '#ADD5EB')
        })
        .join('') +
      caixa('glass-strong', 1528, 370, 280, 300) +
      ico('documento', 1560, 402, 60) +
      t('h3', 'item', 1560, 488, 220, 'Ata') +
      t('p', 'note c-2', 1560, 540, 224, 'Presenças, votos e deliberações registrados.') +
      t('p', 'lead', 112, 730, 1600, 'A Semog conduz a reunião, registra presença e votos e redige a ata.') +
      t('p', 'note c-3', 112, 876, 1600, 'Pauta de referência. Itens e ordem seguem a convenção e a orientação jurídica de cada empreendimento.') +
      rodape(c),
  },
  {
    nome: 'AGI: responsabilidades',
    cls: 'bg-light',
    html: (c) => {
      const CX = [452, 912, 1372]
      const linhas = [
        ['Construtora', false, ['Entrega memorial e cronograma e valida a comunicação.', 'Participa e esclarece dúvidas do empreendimento.', 'Faz vistorias, entrega chaves e manual e responde pelas garantias.']],
        ['Semog', true, ['Prepara orçamento, convocação, comunicação e pauta.', 'Conduz a assembleia, registra os votos e redige a ata.', 'Acompanha os encaminhamentos e implanta a administração.']],
      ]
      return (
        t('h2', 'title', 112, 96, 1600, 'Quem faz o quê, <b>sem área cinzenta.</b>') +
        ['Antes da AGI', 'Durante a AGI', 'Depois da AGI'].map((h, k) => t('p', 'small c-blue', CX[k], 250, 400, `<b>${h}</b>`)).join('') +
        linhas
          .map(([quem, deep, cels], r) => {
            const y = 312 + r * 232
            const cor = deep ? ' on-dark' : ''
            return (
              caixa(deep ? 'card-deep' : 'card', 112, y, 1696, 208) +
              t('h3', 'item' + cor, 156, y + 82, 280, quem) +
              cels.map((tx, k) => t('p', 'body' + (deep ? ' on-dark' : ' c-2'), CX[k], y + 41, 400, tx)).join('')
            )
          })
          .join('') +
        t('p', 'small c-2', 112, 800, 1696, '<b>Escritório jurídico parceiro:</b> convenção, regimento e orientação nos registros. <b>Condôminos:</b> deliberam e elegem; o síndico eleito passa a decidir.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'Depois da AGI: encaminhamentos',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 120, 1600, 'A ata abre os próximos passos.<br><b>Nenhum deles é automático.</b>') +
      [
        ['cnpj', 'CNPJ', 'Inscrição do condomínio na Receita Federal.'],
        ['banco', 'Conta bancária', 'Conta própria, em nome do condomínio.'],
        ['cartorio', 'Registros', 'Ata e convenção levadas a registro, conforme orientação jurídica.'],
        ['documento', 'Contratos e cobrança', 'O condomínio passa a contratar e a arrecadar em seu nome.'],
      ]
        .map(([i, tit, txt], k) => ico(i, COL(k), 390, 64) + t('h3', 'item', COL(k), 480, 400, tit) + t('p', 'small c-2', COL(k), 536, 360, txt))
        .join('') +
      caixa('glass', 112, 730, 1696, 148) +
      t('p', 'body', 168, 762, 1580, 'A Semog acompanha cada encaminhamento conforme o escopo contratado. Os prazos dependem da Receita Federal, dos bancos e dos cartórios.') +
      rodape(c),
  },
  {
    nome: 'Implantação administrativa',
    cls: 'bg-deep',
    html: (c) =>
      // Da cena de implantação do site ficam o prédio e os quatro itens conferidos, que repetem o texto
      // do slide; saem a coluna de órgãos e os conectores do topo, que pertencem a outra etapa.
      arte(peca('cena-empreendimento-larga-etapa-4', 'noite', { x: 1010, y: 190, w: 830, vb: '300 3100 810 680', tirar: [/ d="M8[07]0 3050H/, /<text[^>]* x="(154|70)" /] }) + T(1840, 930, 'Desenho ilustrativo', 'a2', 'end')) +
      t('h2', 'title', 112, 120, 900, 'No primeiro dia do morador,<br><b>o condomínio já funciona.</b>') +
      pontos(112, 364, 860, [
        'Equipe dimensionada e contratada',
        'Portaria e áreas comuns em operação',
        'Cadastro dos condôminos e primeira cobrança',
      ], { passo: 64, extra: 'c-2' }) +
      t('p', 'note c-3', 112, 800, 860, 'Itens e prazos conforme o escopo contratado para cada empreendimento.') +
      rodape(c),
  },
  {
    nome: 'Depois da entrega: conservar o padrão',
    cls: 'bg-light',
    html: (c) =>
      arte(
        // Prédio do site sem os rótulos; os do slide entram em tamanho de leitura.
        peca('cena-empreendimento-larga-etapa-5', 'claro', { x: 330, y: 290, w: 592, vb: '265 3095 845 680', semTexto: true }) +
          T(340, 494, 'Unidades', 'ab', 'end') + T(340, 528, 'Proprietários', 'a2', 'end') + T(340, 556, 'e ocupantes', 'a2', 'end') +
          T(686, 400, 'Áreas comuns', 'ab') + T(686, 434, 'Síndico e condomínio', 'a2'),
      ) +
      t('h2', 'title', 112, 104, 1600, 'Depois da entrega, cada um sabe<br><b>como cuidar do que recebeu.</b>') +
      caixa('card-deep', 956, 604, 852, 162, 'border-radius:28px') +
      [
        ['chave', 'Proprietários e ocupantes', 'Conhecem os cuidados e as manutenções da unidade, conforme os documentos do empreendimento.', false],
        ['pessoas', 'Síndico e condomínio', 'Sabem o que cabe ao condomínio nas áreas comuns e decidem com plano e cotações em mãos.', false],
        ['documento', 'Semog', 'Apresenta as responsabilidades de cada um, planeja as manutenções com o síndico e cota os serviços.', true],
      ]
        .map(([i, tit, txt, deep], k) => {
          const y = 310 + k * 152 + (deep ? 8 : 0)
          return ico(i, 984, y + 6, 48, deep ? 'on-dark' : '') + t('h3', 'item' + (deep ? ' on-dark' : ''), 1056, y, 720, tit) + t('p', 'small' + (deep ? ' on-dark' : ' c-2'), 1056, y + 46, 730, txt)
        })
        .join('') +
      t('p', 'lead c-2', 112, 792, 1696, 'O objetivo é preservar o padrão entregue e, quando possível, melhorá-lo.') +
      t('p', 'note c-3', 112, 872, 1500, 'Desenho ilustrativo. Orientação e apoio administrativo. Engenharia, vistoria, manual do morador e garantias são da construtora.') +
      rodape(c),
  },
  {
    nome: 'Valor: cuidado que atravessa os anos',
    cls: 'bg-deep',
    html: (c) =>
      arte(
        peca('cena-valor-larga-etapa-1', 'noite', { x: 56, y: 262, w: 560, vb: '-50 5 500 420' }) +
          peca('cena-valor-larga-etapa-2', 'noite', { x: 904, y: 262, w: 560, vb: '-50 5 500 420', trocar: [['O padrão da entrega', 'Padrão conservado']] }),
      ) +
      t('h2', 'title', 112, 96, 1600, 'Um condomínio bem cuidado<br><b>fala bem de quem construiu.</b>') +
      [
        [112, 'Cuidado', 'O padrão vira rotina.', 'Com o síndico, a Semog planeja as manutenções do ano, cota os serviços e acompanha cada data.'],
        [960, 'Tempo', 'Os anos passam. O padrão fica.', 'A manutenção em dia ajuda a conservar a fachada, o lazer e as áreas comuns.'],
      ]
        .map(([x, passo, tit, txt]) => t('p', 'tag c-sky', x + 524, 290, 290, passo) + t('h3', 'item', x + 524, 326, 290, tit) + t('p', 'small c-2', x + 524, 426, 290, txt, 'font-size:24px;line-height:34px'))
        .join('') +
      caixa('glass', 112, 770, 1696, 104) +
      t('p', 'body', 168, 801, 1580, 'A administração continua com o síndico: manutenções planejadas e moradores orientados.') +
      t('p', 'note c-3', 112, 904, 1400, 'Calendário e linha do tempo ilustrativos, sem dados reais.') +
      rodape(c),
  },
  {
    nome: 'Valor: de quem mora ao próximo lançamento',
    cls: 'bg-light',
    html: (c) =>
      arte([3, 4, 5].map((e, k) => peca('cena-valor-larga-etapa-' + e, 'claro', { x: 112 + k * 576 + 12, y: 182, w: 520, vb: `-50 ${(e - 2) * 600 + 5} 500 435` })).join('')) +
      t('h2', 'title', 112, 96, 1700, 'Quem mora bem <b>leva a marca adiante.</b>') +
      [
        ['Morar', 'Patrimônio cuidado, bom de morar.', 'O cuidado ajuda a preservar o patrimônio de quem comprou. O dia a dia confirma a escolha.'],
        ['Confiança', 'Quem mora bem conta para os outros.', 'Morador satisfeito indica, avalia bem o lugar onde vive e volta a confiar na marca.'],
        ['Reputação', 'A reputação abre o próximo lançamento.', 'Cada empreendimento bem cuidado vira referência para o próximo estande.'],
      ]
        .map(([passo, tit, txt], k) => {
          const x = 112 + k * 576
          return t('p', 'tag c-blue', x, 642, 520, passo) + t('h3', 'item', x, 674, 530, tit, 'font-size:30px;line-height:38px') + t('p', 'small c-2', x, 758, 530, txt, 'font-size:24px;line-height:34px')
        })
        .join('') +
      t('p', 'note c-3', 112, 916, 1696, 'Ilustração do raciocínio, sem dados reais. Engenharia, vistorias e garantias seguem com a construtora.') +
      rodape(c),
  },
  {
    nome: 'O que muda para a equipe da construtora',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 120, 1400, 'O que muda <b>para a sua equipe.</b>') +
      [
        ['eqVendas', 'Vendas', 'Divulga uma taxa condominial com memória de cálculo.'],
        ['eqObra', 'Engenharia e relacionamento', 'Seguem com a entrega da obra e as garantias. A rotina do condomínio fica com a administração.'],
        ['eqComprador', 'Comprador', 'Chega às chaves informado e encontra o condomínio em operação.'],
        ['eqLancamentos', 'Próximos lançamentos', 'O mesmo método em Recife, João Pessoa, Campina Grande e Belém.'],
      ]
        .map(([i, tit, txt], k) => {
          const x = k % 2 ? 984 : 112
          const y = 300 + Math.floor(k / 2) * 270
          return arte(peca('arte-' + i, 'noite', { x, y, w: 290 })) + t('h3', 'item', x + 310, y + 6, 520, tit) + t('p', 'body c-2', x + 310, y + 58, 520, txt)
        })
        .join('') +
      rodape(c),
  },
  {
    nome: 'Quem implanta',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 104, 1600, 'Quem implanta: <b>a Semog, desde 1991.</b>') +
      numeros([['35', 'anos de mercado'], ['650', 'condomínios'], ['70 mil', 'clientes'], ['4', 'Unidades']], 236) +
      unidades(c, 510, 300) +
      t('p', 'lead c-2', 112, 850, 1696, '5º lugar no Ranking Top 200 da Superlógica e G20 Condo pelo terceiro ciclo seguido.') +
      rodape(c),
  },
  {
    nome: 'Convite: reunião de implantação',
    cls: 'bg-foto',
    html: (c) =>
      fundoFoto(c, 'recife-hora-azul') +
      t('h2', 'state', 112, 120, 1080, 'O próximo empreendimento <b>começa numa reunião.</b>') +
      t('p', 'lead', 112, 440, 1000, 'Para essa reunião, ajuda trazer:') +
      pontos(112, 514, 1000, ['Memorial de incorporação e quadro de áreas', 'Número de unidades, torres e itens de lazer', 'Previsão de entrega e de habite-se', 'Minuta de convenção, se já existir', 'Serviços previstos: portaria, limpeza e manutenção'], { passo: 58, extra: 'c-2' }) +
      t('p', 'small', 112, 836, 1080, 'Saímos com escopo e cronograma por empreendimento. A proposta vem em seguida.') +
      caixa('card', 1270, 150, 538, 760) +
      `<div style="left:1379px;top:206px;width:320px;height:320px">${c.qr('proposta')}</div>` +
      t('p', 'item on-light center', 1290, 566, 498, '<a href="https://www.semog.com.br/proposta">semog.com.br/proposta</a>') +
      t('p', 'small on-light c-2 center', 1290, 640, 498, 'WhatsApp (11) 3003-4506') +
      t('p', 'small on-light c-2 center', 1290, 684, 498, '<a href="mailto:ola@semog.com.br">ola@semog.com.br</a>') +
      t('p', 'note on-light c-3 center', 1290, 746, 498, 'Ver apresentação online') +
      t('p', 'note on-light c-blue center', 1290, 782, 498, `<a href="${c.urlApresentacao}">${c.enderecoApresentacao}</a>`, 'font-size:22px;line-height:30px') +
      t('p', 'note on-light c-3 center', 1320, 838, 438, 'Resposta em até 24 horas úteis.') +
      t('p', 'note c-3', 112, 920, 1000, 'Desenhos ilustrativos, sem dados reais. Imagens das cidades criadas com IA.') +
      rodape(c),
  },
]

export default {
  slug: 'construtoras',
  titulo: 'Semog · O condomínio começa antes das chaves',
  slides,
}
