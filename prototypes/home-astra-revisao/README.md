# Semog · O condomínio por dentro

[Desktop](home-1440.jpg) · [Celular](home-390.jpg) · [Maquete](operacao-1440.jpg) · [Origem das imagens](imagens.md)

| Capa | Dia | Noite |
| --- | --- | --- |
| Desktop 1440 × 900 | [Abrir](capa-dia-1440.jpg) | [Abrir](capa-noite-1440.jpg) |
| Celular 390 × 844 | [Abrir](capa-dia-390.jpg) | [Abrir](capa-noite-390.jpg) |

## Prévia

Servir apenas [home-astra](../home-astra/), com os arquivos e a pasta de recursos no mesmo nível de `index.html`. A partir da raiz do repositório, `python3 -m http.server 4863 --bind 127.0.0.1 --directory prototypes/home-astra` abre a [prévia local](http://127.0.0.1:4863/). O pacote é independente do Next, sem dependências de execução, rastreamento ou formulário. Os links comerciais levam ao site em produção. Não enviar dados de teste.

## Decisões de UX

O síndico encontra o serviço e o pedido de proposta na primeira tela. Quem já é cliente acessa o portal pelo cabeçalho. A 2ª via depende do acesso à conta. A consulta por CPF da triagem do site fica fora da prévia.

A luz muda junto com a rotina. De dia, orçamentos e manutenção. À noite, assembleia. Na maquete, o visitante escolhe um andar e acompanha a tarefa, da cotação da limpeza da caixa d’água à conferência da nota. Os painéis também abrem pelo teclado e sem JavaScript. Não há rolagem capturada nem animação automática. As duas apresentações aprofundam o atendimento por público.

## Conteúdo e SEO

- Um H1 nomeia o serviço. Números, títulos, rotinas e links de cidade vêm no HTML inicial. A fachada tem dimensões e prioridade alta. As imagens seguintes usam carregamento tardio. O rodapé identifica as imagens conceituais.
- A prévia tem `noindex,nofollow`. Antes de integrar ao site, recuperar os metadados e dados estruturados institucionais, usar a canonical `https://www.semog.com.br/`, conferir a política de indexação de produção e testar os caminhos de conversão e consentimento. O sitemap e o site atual permanecem intactos.
- Os 35 anos, mais de 650 condomínios, 70 mil clientes e 100 especialistas vêm de [home.ts](../../content/pages/home.ts), nos blocos de prova e estatísticas. A fundação no Recife em 1991 vem de [semog.ts](../../content/pages/semog.ts). Os números retratam o conteúdo de dezembro de 2026 e exigem atualização futura.
- [site.ts](../../content/site.ts) fornece portal, Unidades e bairros. [Condomínios](../../public/apresentacoes-comerciais/condominios.html) e [construtoras](../../public/apresentacoes-comerciais/construtoras.html) fundamentam a divisão de responsabilidades. [O aplicativo](https://www.semog.com.br/solucoes#aplicativo) usa a âncora confirmada no HTML publicado. A rota isolada `/aplicativo` devolveu 404.
- O logo, o ícone, as fontes e a captura de demonstração do app foram copiados de [public/semog-logo-light.svg](../../public/semog-logo-light.svg), [src/app/icon.svg](../../src/app/icon.svg), [src/fonts/files](../../src/fonts/files) e [public/app-screens](../../public/app-screens). As quatro cenas arquitetônicas foram geradas para a proposta.

## Medições locais em 16/12/2026

Chrome 159 no Mac, Playwright 1.58.2 e Lighthouse CLI 13.8 em localhost. O perfil móvel simulado mediu 99 em desempenho, 100 em acessibilidade, boas práticas e navegação por agentes. SEO técnico ficou em 63 porque o único item reprovado foi a indexação, bloqueada de propósito.

| Medida móvel de laboratório | Resultado |
| --- | --- |
| LCP da fachada | 1,95 s |
| CLS | 0,00001 |
| Tempo total de bloqueio | 0 ms |
| Transferência medida antes e depois das imagens responsivas | 728.496 → 379.591 bytes |

Sem dados de campo, INP, posição na busca ou conversão medidos. O resultado de laboratório depende do perfil e da hospedagem. O Lighthouse ainda estima economia de cerca de 93 KiB em imagens. A prévia prioriza a nitidez nas telas de alta densidade.

O teste no Chrome percorreu a página e verificou a renderização de 320 a 1920 px, o menu com Escape, foco, teclado, troca de luz, quatro andares, redução de movimento, ausência de JavaScript e falha da imagem noturna. A captura após redimensionamento estabilizado mostrou um único cabeçalho. Os 14 destinos responderam 200 após redirecionamentos, sem login ou envio de formulário. Não houve teste em aparelho físico, Safari ou Firefox. Não foram executados build ou suíte da aplicação Next.

Direção e implementação no despacho Orca com `gpt-6.3-astra` e esforço `xhigh`. A revisão independente e o compartilhamento da prévia cabem à coordenação.
