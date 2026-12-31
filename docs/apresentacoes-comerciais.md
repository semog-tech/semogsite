# Apresentações comerciais públicas

As apresentações aprovadas têm entradas próprias, sem o shell React do institucional:

- `https://www.semog.com.br/para-condominios`
- `https://www.semog.com.br/para-construtoras`
- PDFs: `/apresentacoes-comerciais/semog-condominios.pdf` e
  `/apresentacoes-comerciais/semog-construtoras.pdf`.

O formulário permanece em `https://www.semog.com.br/proposta`. **Não enviar formulário
na produção ou em preview durante QA:** o preview pode usar banco e e-mail reais.

## Fonte e reprodução

`presentations/template.html` é a base única das duas páginas. `pnpm presentations:build`
gera as entradas em `public/apresentacoes-comerciais/`; `pnpm presentations:check` confere se
as saídas correspondem ao template. `pnpm dev` e `pnpm build` geram antes de iniciar.

Desde 30/12/2026 elas usam a identidade do site (Clash Display, Satoshi, navy e gelo) e as
imagens de cidade de `public/media/cidades`, geradas com IA e avisadas no rodapé. Os desenhos e
as cenas vêm da versão de 15/12/2026 (`cenas.js`). O Semog Garante saiu.

O menu é o do site, copiado no template; `tests/int/apresentacoes-menu.int.spec.ts` falha se os
links divergirem de `content/site.ts`. O efeito de vidro do menu vem de `/vidro.js`, o mesmo arquivo
que o site carrega. A escolha de público fica na capa.

A pasta pública permite somente dois HTML, `site.css`, `site.js`, `cenas.js`, dois PDFs e cinco
WOFF2, cópias de `src/fonts/files`. Fontes e PDFs mantêm URLs estáveis e revalidação, sem cache
imutável.

## PDFs

`pnpm presentations:pdf` gera os dois arquivos a partir de `presentations/pdf/` (um `deck-*.mjs`
por público, `base.css` e as peças em `arte-site/`). Usa o Chrome da máquina, não roda na CI, e
para se algum texto sair da página ou cobrir outro. Com `PROVA=<pasta>` grava uma imagem por
página. Ao mudar um texto na página online, confira se o PDF diz o mesmo.

## Rotas, headers e indexação

`public/_redirects` usa proxy 200 exato das URLs públicas para os HTMLs, pois o Worker
usa `assets.html_handling: none`. `next.config.ts` tem rewrites equivalentes no Next.
A CSP é exclusiva destas apresentações: scripts e fontes locais, SVG e estilos inline;
sem tags, analytics, formulário próprio ou chamadas externas. Os links de proposta levam a
`/proposta` e a `/incorporadoras#proposta`.

Cada HTML tem título, descrição, Open Graph textual e canonical do público correspondente.
O sitemap inclui apenas as URLs públicas. Os HTMLs brutos apontam para a URL limpa por
canonical no documento e header `Link`; não recebem `noindex` que pudesse contaminar a
resposta via proxy. O gate `X-Robots-Tag` existente de preview permanece: no Next depende
de `SITE_ALLOW_INDEX`, nos assets Cloudflare depende do host de preview em `_headers`.
Os arquivos diretos em produção são públicos por desenho.

Documentação primária consultada: [Cloudflare proxy 200](https://developers.cloudflare.com/workers/static-assets/redirects/#proxying),
[headers de assets](https://developers.cloudflare.com/workers/static-assets/headers/) e guias
`rewrites`/`headers` da versão Next instalada em `node_modules/next/dist/docs/`.

## QA e retorno

`pnpm test:e2e` inclui público inicial sem JavaScript, capítulos, recarga e histórico,
seletor, pausa, mobile, canonical, sitemap, CSP e GET/HEAD dos PDFs. Para repetir os testes
específicos contra Wrangler: `PRESENTATIONS_BASE_URL=http://127.0.0.1:8787 pnpm exec playwright test
tests/e2e/apresentacoes.e2e.spec.ts --config=playwright.config.ts --project=chromium` (o Next isolado do harness também é iniciado).
Conferir igualmente o host de preview e a resposta indexável com host de produção,
sem enviar formulários. Conferir no Chrome os dois públicos, 390px, breakpoint 1279px,
foco, hover, reduced motion e cenas ao rolar.

O bundle se prepara com `pnpm cf:build`, sem deploy. `pnpm cf:preview` serve o bundle
localmente com banco/e-mail/CRM desativados pelo config de preview. A revisão independente
é coordenada fora desta implementação. Esta frente entrega PR rascunho; não publica sozinha.

**Rollback:** reverter o commit desta frente e passar pelos portões da CI antes do deploy
normal. Isso remove rotas, assets, metadados e sitemap em conjunto; não altera DNS, banco,
cron, segredos nem configurações de cobrança. A coordenação guarda a versão Cloudflare
anterior antes de publicar e confere as URLs reais depois do deploy.
