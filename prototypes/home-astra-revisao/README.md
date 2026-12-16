# Semog · O condomínio por dentro

[Abrir a prévia local](http://127.0.0.1:4863/) · [Experimentar o Semog One](http://127.0.0.1:4863/#semog-one) · [Página no desktop](home-1440.jpg) · [Página no celular](home-390.jpg) · [Origem das imagens](imagens.md)

| Estado | Desktop 1440 × 900 | Celular 390 × 844 | Celular 320 × 720 |
| --- | --- | --- | --- |
| Capa de dia | [Abrir](capa-dia-1440.jpg) | [Abrir](capa-dia-390.jpg) | — |
| Capa à noite | [Abrir](capa-noite-1440.jpg) | [Abrir](capa-noite-390.jpg) | — |
| Reconhecimento G20 | [Abrir](ranking-1440.jpg) | [Abrir](ranking-390.jpg) | [Abrir](ranking-320.jpg) |
| Convocação para assembleia | [Abrir](one-assembleia-1440.jpg) | [Abrir](one-assembleia-390.jpg) | [Abrir](one-assembleia-320.jpg) |
| Parecer e assinatura | [Abrir](one-contas-1440.jpg) | [Abrir](one-contas-390.jpg) | [Abrir](one-contas-320.jpg) |
| Comunicado pelo WhatsApp | [Abrir](one-whatsapp-1440.jpg) | [Abrir](one-whatsapp-390.jpg) | [Abrir](one-whatsapp-320.jpg) |
| Acompanhamento de cobranças | [Abrir](one-cobranca-1440.jpg) | [Abrir](one-cobranca-390.jpg) | [Abrir](one-cobranca-320.jpg) |
| Convite para pedir proposta | [Abrir](entrada-1440.jpg) | [Abrir](entrada-390.jpg) | [Abrir](entrada-320.jpg) |

## O que muda para quem visita

O síndico encontra o serviço e o pedido de proposta na primeira tela. Quem já é cliente acessa o portal pelo cabeçalho. A 2ª via depende do acesso à conta. A [maquete](operacao-1440.jpg) explica uma tarefa por andar. A luz da fachada acompanha a rotina de dia e à noite. Uma nova imagem da entrada ao entardecer fecha o percurso com o convite para conversar.

**Semog One** ganha acesso no menu e apresenta a tecnologia própria incluída na administração. O síndico pode acompanhar uma assembleia sem instalar aplicativo, da convocação ao recibo, e entender como a equipe prepara as contas, redige o parecer e acompanha cobranças. O aplicativo do morador fica como acesso secundário. A página oferece a gestão da Semog, sem venda de licença.

- A [demonstração ilustrativa](etapas.jpg) usa 11 desenhos SVG para 12 etapas. A convocação conecta os temas Assembleia e WhatsApp. Os símbolos e documentos são ilustrativos, sem dados, placares de votação ou integração com sistemas reais.
- Escolher um tema por toque ou clique inicia uma passagem pelas três etapas. É possível pausar, retomar, repetir ou selecionar uma etapa. As setas laterais, Home e End mudam de tema. Com movimento reduzido, o avanço é manual. [Sem JavaScript](sem-js-390.jpg), todas as etapas e a previsão para 2027 continuam visíveis.
- A nota de 13 px preserva a atribuição de “5ª melhor administradora do Brasil*” ao [ranking G20 Condo da Superlógica, ciclo 2026/27](https://imprensa.superlogica.com/releases/g20-superlogica-premia-lideres-do-mercado-imobiliario-e-condominial/), conforme texto e conferência da coordenação. Revisar a afirmação na mudança de ciclo.

## Fontes e limites

Leandro confirmou a exclusividade da plataforma para a Semog e os recursos incluídos hoje. São eles a integração com WhatsApp para boletos, comunicados e assembleias, a prestação digital com análise detalhada, a cobrança avançada, a assinatura com parecer preparado pela Semog e a assembleia com votação no navegador e auditoria. Gestão de documentos, previsão orçamentária inteligente e gestão de manutenção ficam separadas sob **Previsto para 2027**, segundo a mesma orientação.

A investigação da coordenação no `semogapp`, revisão `0f5cc3186e2c558d996450ea0353547ce28cc76c`, fundamenta a assinatura opcional do conselho e a publicação em `src/features/prestacoes/lib/vocabulario.ts` e `server/api/rotas/tabela.ts`. O recibo e o sigilo do voto vêm de `docs/assembleias/pagina-do-condomino.md`. O bloco financeiro de [software de gestão](../../content/pages/software-de-gestao-condominial.ts) confirma boletos, conciliação e acompanhamento da inadimplência.

Os 35 anos, mais de 650 condomínios, 70 mil clientes e 100 especialistas vêm de [home.ts](../../content/pages/home.ts), em dezembro de 2026. A fundação no Recife em 1991 vem de [semog.ts](../../content/pages/semog.ts). [site.ts](../../content/site.ts) fornece portal, Unidades e bairros. As apresentações para [condomínios](../../public/apresentacoes-comerciais/condominios.html) e [construtoras](../../public/apresentacoes-comerciais/construtoras.html) fundamentam a divisão de responsabilidades. A prévia usa o [logo](../../public/semog-logo-light.svg), o [ícone](../../src/app/icon.svg) e as [fontes locais](../../src/fonts/files) do site. As cinco cenas arquitetônicas foram geradas por IA.

## Prévia e SEO

Servir apenas [home-astra](../home-astra/). Na raiz do repositório, o comando para uma nova sessão é `python3 -m http.server 4863 --bind 127.0.0.1 --directory prototypes/home-astra`. O pacote estático é independente do Next, sem dependências de execução, rastreamento ou formulário. Os links comerciais levam ao site em produção. Não enviar dados de teste.

Um H1 identifica o serviço. Os textos e links das cidades estão no HTML inicial. A imagem principal tem dimensões e prioridade alta. A cena noturna só carrega sob demanda. As imagens abaixo da dobra usam carregamento tardio.

A prévia tem `noindex,nofollow`. Antes de integrar ao site, recuperar os metadados e dados estruturados institucionais, usar a canonical `https://www.semog.com.br/`, conferir a política de indexação da produção e testar os caminhos de conversão e consentimento. O sitemap e o site atual permanecem intactos.

## Medições locais em 16/12/2026

No Chrome 159 no Mac, o Lighthouse CLI 13.8.0 com perfil móvel simulado em localhost mediu 99 em desempenho, 100 em acessibilidade, boas práticas e navegação por agentes. SEO técnico ficou em 63 porque o único item reprovado foi a indexação, bloqueada de propósito.

| Medida móvel de laboratório | Resultado |
| --- | --- |
| LCP da fachada | 2,10 s |
| CLS | 0,00001 |
| Tempo total de bloqueio | 0 ms |
| Transferência inicial | 387.545 bytes |

O Lighthouse estima economia de 82 KiB em imagens. A prévia preserva a nitidez nas telas de alta densidade. O resultado de laboratório depende do perfil e da hospedagem. Não há medição de campo, INP, posição nos resultados de busca ou conversão.

A verificação local com Playwright 1.58.2 percorreu as 12 etapas em 1440, 390 e 320 px, o menu com Escape, a troca de luz, a maquete, o foco, o teclado, a pausa, a retomada, o fim da sequência, a redução de movimento, a leitura sem JavaScript e a falha da imagem noturna. Os 15 destinos externos responderam 200 após redirecionamentos, sem login ou envio de formulário. Não houve teste em aparelho físico, Safari ou Firefox. O protótipo fica fora da aplicação Next, cujo build e suíte não foram executados.

Direção e implementação no despacho Orca com `gpt-6.3-astra` e esforço solicitado `xhigh`. A revisão independente e o compartilhamento da prévia cabem à coordenação.
