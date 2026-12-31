// PDF para síndicos e conselhos. O síndico decide; a Semog prepara, executa e registra.
import { ico, seta, rodape, t, caixa, pontos, fundoFoto, unidades, numeros } from './lib.mjs'
import { arte, peca, ROTA, P, R, C, T, G, chk, linhaDoTempo, BALANCA } from './arte.mjs'

const COL = (i) => 112 + i * 436
const COL3 = (i) => 112 + i * 576

const slides = [
  {
    nome: 'Capa',
    cls: 'bg-foto',
    html: (c) =>
      fundoFoto(c, 'recife-boa-viagem-hora-azul') +
      `<div class="logo" style="left:112px;top:96px;width:236px;height:38px">${c.logoBranco}</div>` +
      t('h1', 'display', 112, 388, 1300, 'Clareza para<br>quem <b>responde</b><br>pelo condomínio.') +
      t('p', 'lead', 112, 780, 960, 'O síndico decide. A Semog prepara, executa e registra a rotina inteira.') +
      t('p', 'note', 112, 978, 650, `<a href="${c.urlApresentacao}">${c.enderecoApresentacao}</a>`),
  },
  {
    nome: 'A rotina e a responsabilidade do síndico',
    cls: 'bg-light',
    html: (c) => {
      return (
        arte(peca('cena-demanda-larga-etapa-1', 'claro', { x: 940, y: 140, w: 880, vb: '-95 55 1100 940', tirar: [ROTA] })) +
        t('h2', 'title', 112, 104, 800, 'O síndico responde<br>por tudo. <b>Quase sempre<br>ao mesmo tempo.</b>') +
        t('p', 'lead c-2', 112, 380, 720, 'Dinheiro, pessoas, prédio e convivência pedem decisão no mesmo dia.') +
        caixa('card-deep', 112, 690, 760, 176) +
        t('p', 'lead on-dark', 160, 728, 664, 'Sem apoio, o síndico decide no escuro e responde sozinho.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'O custo de fazer tudo sozinho',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 120, 780, 'Sem apoio, cada demanda vira <b>mais uma pendência.</b>') +
      t('p', 'lead c-2', 112, 496, 720, 'O custo aparece no tempo de quem decide, nas urgências que saem caras e na tensão das assembleias.') +
      [
        ['documento', 'Orçamentos pedidos um a um, sem base de comparação.'],
        ['ferramenta', 'Manutenção lembrada só quando já virou urgência.'],
        ['clipe', 'O documento de uma despesa só aparece se alguém pedir.'],
      ]
        .map(([i, txt], k) => caixa('glass', 980, 140 + k * 236, 828, 204) + ico(i, 1028, 210 + k * 236, 64) + t('p', 'sub', 1130, 192 + k * 236, 630, txt))
        .join('') +
      t('p', 'note c-3', 980, 856, 828, 'Situações ilustrativas da rotina de um condomínio.') +
      rodape(c),
  },
  {
    nome: 'O que muda: papéis claros',
    cls: 'bg-light',
    html: (c) =>
      t('h2', 'title', 112, 104, 1500, 'O síndico decide.<br><b>A Semog prepara e executa.</b>') +
      caixa('card', 112, 320, 760, 430) +
      t('h3', 'item', 168, 368, 640, 'Síndico, conselho e assembleia') +
      pontos(168, 452, 640, ['Definem prioridades e orçamento', 'Escolhem fornecedores e aprovam contas', 'Respondem pelo condomínio'], { passo: 64 }) +
      caixa('card-deep', 1048, 320, 760, 430) +
      t('h3', 'item on-dark', 1104, 368, 640, 'Semog') +
      pontos(1104, 452, 648, ['Dá auxílio administrativo no dia a dia', 'Levanta cotações e monta o comparativo', ['Executa as rotinas financeira, contábil e de pessoal', 2], 'Registra e comprova o que foi feito'], { passo: 56, extra: 'on-dark' }) +
      t('p', 'note c-2 center', 872, 458, 176, 'decisão') +
      seta(892, 496, 136, '#2F4FA0') +
      seta(892, 560, 136, '#2F4FA0', true) +
      t('p', 'note c-2 center', 872, 592, 176, 'informação') +
      t('p', 'lead c-2', 112, 808, 1500, 'A decisão continua no condomínio. Preparar, executar e registrar passa a ter método.') +
      rodape(c),
  },
  {
    nome: 'Uma demanda, do prédio ao registro',
    cls: 'bg-deep',
    html: (c) => {
      // As cinco estações são recortes da mesma cena do site (visão geral), sem a linha de rota.
      const est = (vb, x, y, w) => peca('cena-demanda-larga-etapa-6', 'noite', { x, y, w, vb, tirar: [ROTA] })
      const s = est('245 60 450 925', 112, 330, 219) + est('955 28 850 750', 366, 365, 430) + est('1462 850 400 650', 831, 330, 277) + est('1050 1147 410 260', 1143, 460, 300) + est('130 1072 800 478', 1478, 456, 330)
      const cap = [
        [112, 219, 'O prédio pede', 'A manutenção do elevador precisa de cotação.'],
        [366, 430, 'A Semog prepara', 'A equipe de auxílio administrativo levanta propostas e monta o comparativo.'],
        [831, 277, 'O síndico decide', 'Com o comparativo na mão.'],
        [1143, 300, 'A Semog executa', 'Apoia a contratação, avisa os moradores e lança a despesa.'],
        [1478, 330, 'Fica registrado', 'Na prestação de contas, com cotações, aprovação e nota.'],
      ]
      return (
        arte(s) +
        [333, 798, 1110, 1445].map((x) => seta(x, 543, 32, '#7EBADC')).join('') +
        t('h2', 'title', 112, 96, 1500, 'Siga uma demanda,<br><b>do prédio ao registro.</b>') +
        cap.map(([x, w, tit, txt]) => t('p', 'body c-sky', x, 800, w, `<b>${tit}</b>`) + t('p', 'note c-2', x, 846, w, txt)).join('') +
        t('p', 'note c-3 center', 400, 940, 1120, 'Simulação ilustrativa. Não é tela real nem dado de condomínio.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'Auxílio administrativo e cotações',
    cls: 'bg-light',
    html: (c) =>
      arte(peca('cena-demanda-larga-etapa-3', 'claro', { x: 1000, y: 150, w: 820, vb: '948 22 866 760', tirar: [ROTA] })) +
      t('h2', 'title', 112, 104, 820, 'A cotação chega pronta <b>para o síndico decidir.</b>') +
      t('p', 'lead c-2', 112, 320, 800, 'Uma equipe de auxílio administrativo cuida do que hoje toma o tempo do síndico.') +
      pontos(112, 478, 820, ['Levanta propostas de fornecedores para o serviço pedido.', 'Monta o comparativo: mesmo escopo, prazo e valor lado a lado.', 'Apoia a contratação do fornecedor escolhido.'], { passo: 66, extra: 'c-2' }) +
      t('p', 'note c-3', 112, 836, 820, 'A escolha é do síndico. O que a convenção exigir vai ao conselho ou à assembleia.') +
      rodape(c),
  },
  {
    nome: 'Manutenção planejada',
    cls: 'bg-deep',
    html: (c) =>
      arte(
        linhaDoTempo(112, 400, 1696, ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'], [0.045, 0.23, 0.41, 0.5, 0.68, 0.865]) +
          T(1808, 344, 'Plano do ano: manutenções previstas. Calendário ilustrativo.', 'a2', 'end'),
      ) +
      t('h2', 'title', 112, 104, 1500, 'Manutenção planejada entra no orçamento<br><b>antes de virar urgência.</b>') +
      [
        ['Semog prepara', 'O plano do ano, com cotações', 'As manutenções previstas são organizadas com o síndico, e os serviços, cotados.'],
        ['O síndico decide', 'O que fazer e quando', 'Com o plano e as cotações em mãos. A previsão orçamentária é aprovada em assembleia.'],
        ['Semog executa e registra', 'Contratação apoiada, moradores avisados', 'Cada serviço contratado entra na prestação de contas com o documento que o comprova.'],
      ]
        .map(([qd, tit, txt], k) => caixa('glass', COL3(k), 520, 544, 370) + t('p', 'tag c-sky', COL3(k) + 40, 556, 460, qd) + t('h3', 'item', COL3(k) + 40, 604, 470, tit) + t('p', 'small c-2', COL3(k) + 40, 712, 464, txt))
        .join('') +
      rodape(c),
  },
  {
    nome: 'Assembleias',
    cls: 'bg-light',
    html: (c) =>
      caixa('card', 1010, 130, 798, 750) +
      arte(peca('cena-empreendimento-larga-etapa-3', 'claro', { x: 1050, y: 170, w: 470, vb: '95 2125 460 585' }) + peca('cena-empreendimento-larga-etapa-3', 'claro', { x: 1530, y: 240, w: 230, vb: '745 2625 183 240' }) + T(1645, 590, 'Ata', 'ab', 'middle') + T(1645, 628, 'redigida e publicada', 'a2', 'middle') + T(1050, 846, 'Presença e votos registrados. Desenho ilustrativo.', 'a2')) +
      t('h2', 'title', 112, 104, 820, 'Assembleia preparada<br>antes, <b>registrada depois.</b>') +
      [
        ['Convocação e pauta', 'Preparadas com o síndico, nos prazos e na forma da convenção.'],
        ['Deliberação', 'Na votação digital, basta um link e um código recebido por e-mail.'],
        ['Condução e ata', 'A Semog conduz a reunião, e o resultado da votação já entra na ata.'],
      ]
        .map(([tit, txt], k) => caixa('node', 112, 406 + k * 150, 28, 28) + t('h3', 'item', 168, 396 + k * 150, 700, tit) + t('p', 'small c-2', 168, 446 + k * 150, 700, txt))
        .join('') +
      t('p', 'note c-3', 112, 850, 820, 'Ata e documentos ficam disponíveis no aplicativo do condômino.') +
      rodape(c),
  },
  {
    nome: 'Pessoas, cobrança, contratos e seguros',
    cls: 'bg-deep',
    html: (c) =>
      arte(['folha', 'balancete', 'ata'].map((n, k) => peca('arte-' + n, 'noite', { x: COL(k), y: 320, w: 240 })).join('') + G(BALANCA, COL(3), 320, 1.5)) +
      t('h2', 'title', 112, 104, 1500, 'Enquanto isso, <b>a rotina segue.</b>') +
      t('p', 'lead c-2', 112, 206, 1400, 'Uma operação inteira, em um só contrato.') +
      [
        ['Pessoas', 'Folha, férias e encargos dos funcionários do condomínio.'],
        ['Cobrança e caixa', 'Boletos, contas a pagar, fluxo de caixa e previsão orçamentária.'],
        ['Contratos e seguros', 'Apoio à contratação de fornecedores e à renovação do seguro.'],
        ['Suporte jurídico', 'Conduzido por escritório de advocacia parceiro.'],
      ]
        .map(([tit, txt], k) => t('h3', 'item', COL(k), 510, 400, tit) + t('p', 'small c-2', COL(k), 562, 370, txt))
        .join('') +
      caixa('glass', 112, 740, 1696, 124) +
      t('p', 'lead', 168, 777, 1580, 'Sem depender de uma decisão do síndico a cada passo.') +
      t('p', 'note c-3', 112, 896, 1400, 'O escopo de cada condomínio é detalhado na proposta.') +
      rodape(c),
  },
  {
    nome: 'Contas do mês',
    cls: 'bg-light',
    html: (c) => {
      const X = 1010
      return (
        caixa('card', X, 130, 798, 750) +
        arte(
          T(X + 40, 196, 'Prestação de contas do mês', 'ab') + P(`M${X + 40} 226H${X + 758}`, 'l2') + // Lançamentos do site sem os rótulos miúdos; os do slide entram em tamanho de leitura.
            peca('cena-demanda-larga-etapa-6', 'claro', { x: X + 40, y: 252, w: 718, vb: '160 1160 720 352', tirar: [ROTA], semTexto: true }) +
            T(X + 60, 372, 'Manutenção do elevador', 'a1', '', 26) + [[1172, '3 cotações'], [1384, 'Aprovação'], [1593, 'Nota fiscal']].map(([tx, txt]) => T(tx, 434, txt, 'a2', 'middle', 20)).join('') +
            R(X + 40, 690, 718, 130, 24, 'f2') + C(X + 100, 755, 28, 'f') + P(chk(X + 84, 755, 1.4), 'l3') + T(X + 152, 746, 'Assinatura digital', 'a1', '', 26) + T(X + 152, 782, 'Síndico e conselho, com data', 'a2'),
        ) +
        t('h2', 'title', 112, 104, 860, 'Nas contas, cada<br>lançamento <b>traz<br>o seu documento.</b>') +
        pontos(112, 400, 800, [
          'Notas, comprovantes e extratos anexados a cada lançamento.',
          ['Síndico e conselho conferem ao longo do mês e aprovam com assinatura digital.', 2],
          'O condômino consulta no aplicativo, sem precisar pedir.',
          'A prestação anual chega à assembleia já conferida.',
        ], { passo: 64, extra: 'c-2' }) +
        t('p', 'note c-3', X, 896, 798, 'Ilustração esquemática, sem dados reais.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'Tecnologia própria e atendimento humano',
    cls: 'bg-deep',
    html: (c) =>
      arte(peca('arte-aparelhos', 'noite', { x: 112, y: 240, w: 760 })) +
      t('p', 'note c-3', 112, 800, 780, 'Desenho ilustrativo. Não é tela real.') +
      t('h2', 'title', 980, 104, 860, 'Tecnologia na operação.<br><b>Gente na relação.</b>') +
      [
        ['alvo', 'Semog One', 'O sistema que a nossa equipe criou. Convocação, votação por link, ata e assinatura no mesmo lugar. Já vem com a administração.'],
        ['celular', 'Aplicativo do condômino', 'Boletos, reservas, assembleias, avisos e documentos no celular de cada morador.'],
        ['conversa', 'Atendimento de gente', 'Aplicativo, WhatsApp e a equipe da Unidade da sua cidade. O síndico tem acesso aos sócios da Semog quando precisar.'],
      ]
        .map(([i, tit, txt], k) => ico(i, 980, 312 + k * 206, 52) + t('h3', 'item', 1060, 316 + k * 206, 740, tit) + t('p', 'body c-2', 1060, 366 + k * 206, 750, txt))
        .join('') +
      rodape(c),
  },
  {
    nome: 'Experiência e presença local',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 104, 1700, 'Desde 1991, <b>é o que a gente faz todo dia.</b>') +
      numeros([['35', 'anos de mercado'], ['650', 'condomínios'], ['70 mil', 'clientes'], ['4', 'Unidades']], 236) +
      unidades(c, 510, 300) +
      t('p', 'lead c-2', 112, 850, 1600, 'Quem atende o síndico trabalha na mesma cidade que ele.') +
      rodape(c),
  },
  {
    nome: 'Prova: reconhecimento',
    cls: 'bg-deep',
    html: (c) => {
      let pts = ''
      for (let i = 0; i < 200; i++) {
        const x = 124 + (i % 20) * 42
        const y = 470 + Math.floor(i / 20) * 42
        pts += i === 4 ? C(x, y, 15, 'flit') + C(x, y, 24, 'l3 fino') : C(x, y, 8, 'barra')
      }
      return (
        arte(pts + T(112, 900, 'Cada ponto é uma posição do Ranking Top 200. Desenho ilustrativo.', 'a2')) +
        t('p', 'num', 112, 150, 600, '5º', 'font-size:240px;line-height:240px;letter-spacing:-8px') +
        t('h2', 'title', 1080, 140, 740, '5º lugar no <b>Ranking Top 200 da Superlógica.</b>') +
        t('p', 'lead c-2', 1080, 330, 720, 'E, pelo terceiro ciclo seguido, entre as 20 administradoras do G20 Condo.') +
        t('p', 'note c-3', 1080, 840, 720, 'Classificação da Superlógica entre as administradoras que usam a plataforma, em 2026.') +
        rodape(c)
      )
    },
  },
  {
    nome: 'Como comparar administradoras',
    cls: 'bg-deep',
    html: (c) =>
      t('h2', 'title', 112, 104, 1300, 'Seis perguntas para comparar<br><b>qualquer administradora.</b>') +
      [
        'Há quanto tempo atua e que carteira comprova?',
        'Quem levanta e compara as cotações do condomínio?',
        'A prestação de contas mostra o documento de cada despesa?',
        'O morador consegue usar a tecnologia oferecida?',
        'Quem atende o síndico tem poder de decisão?',
        'A empresa está regular nos órgãos do setor?',
      ]
        .map((q, k) => {
          const x = k % 2 ? 984 : 112
          const y = 340 + Math.floor(k / 2) * 156
          return ico('check', x, y + 2, 48) + t('p', 'sub', x + 76, y, 730, q)
        })
        .join('') +
      t('p', 'lead c-sky', 112, 850, 1400, 'Leve esta lista para todas as propostas. Inclusive a nossa.') +
      rodape(c),
  },
  {
    nome: 'Como começar: transição planejada',
    cls: 'bg-light',
    html: (c) =>
      t('h2', 'title', 112, 120, 1100, 'A troca é planejada<br><b>para a rotina não parar.</b>') +
      [
        ['Diagnóstico', 'Entendemos contratos, pendências, inadimplência e prioridades do condomínio.'],
        ['Decisão', 'O condomínio aprova a contratação conforme a sua convenção.'],
        ['Transição', 'Documentos, cadastros e comunicação aos condôminos conduzidos pela Semog.'],
        ['Operação', 'Rotinas com prazos definidos, equipe de apoio e prestação de contas todo mês.'],
      ]
        .map(([tit, txt], k) => {
          const y = 500 - k * 48
          const fim = k === 3
          return caixa(fim ? 'card-deep' : 'card', COL(k), y, 392, 330) + t('h3', 'item' + (fim ? ' on-dark' : ''), COL(k) + 36, y + 40, 320, tit) + t('p', 'small ' + (fim ? 'on-dark c-2' : 'c-2'), COL(k) + 36, y + 102, 322, txt) + (k < 3 ? seta(COL(k) + 398, y + 110, 32, '#2F4FA0') : '')
        })
        .join('') +
      t('p', 'note c-3', 112, 880, 1400, 'O cronograma é combinado com o síndico, de acordo com a situação de cada condomínio.') +
      rodape(c),
  },
  {
    nome: 'Convite: diagnóstico e proposta',
    cls: 'bg-foto',
    html: (c) =>
      fundoFoto(c, 'recife-hora-azul') +
      t('h2', 'state', 112, 120, 1080, 'O próximo passo é um <b>diagnóstico</b> do seu condomínio.') +
      t('p', 'lead', 112, 470, 1000, 'Para a primeira conversa, ajuda ter em mãos:') +
      pontos(112, 548, 1000, ['Convenção e regimento interno', 'Último balancete e orçamento aprovado', 'Número de unidades e quadro de funcionários', 'Contratos em vigor'], { passo: 60, extra: 'c-2' }) +
      t('p', 'small', 112, 836, 1000, 'A proposta sai com escopo e valores para o seu caso, sem compromisso.') +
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
  slug: 'condominios',
  titulo: 'Semog · Clareza para quem responde pelo condomínio',
  slides,
}
