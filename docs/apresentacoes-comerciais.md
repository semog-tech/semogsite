# Apresentações comerciais públicas

As apresentações aprovadas têm entradas próprias, sem o shell React do institucional:

- `https://www.semog.com.br/para-condominios`
- `https://www.semog.com.br/para-construtoras`
- PDFs: `/apresentacoes-comerciais/semog-condominios.pdf` e
  `/apresentacoes-comerciais/semog-construtoras.pdf`.

O formulário permanece em `https://www.semog.com.br/proposta`. **Não enviar formulário
na produção ou em preview durante QA:** o preview pode usar banco e e-mail reais.

## Fonte e reprodução

A arte aprovada veio de `semogapp/docs/apresentacoes-comerciais/site/` em 15/12/2026.
`presentations/template.html` é a base única versionada. `pnpm presentations:build`
gera as duas entradas em `public/apresentacoes-comerciais/`; `pnpm presentations:check`
confere se as saídas correspondem ao template. `pnpm dev` e `pnpm build` geram antes de iniciar.
Os ajustes de integração limitam-se a URLs, navegação entre públicos, metadados e público
inicial no HTML. Saira/Inter, logo literal, cenas e movimentos da fonte são preservados.

A pasta pública permite somente dois HTML, `site.css`, `site.js`, `cenas.js`, dois PDFs,
seis WOFF2 utilizados e as respectivas licenças. Template, gerador, pesquisas, arquivos
internos, fontes de desenho e rascunhos não são publicados. Não copiar diretórios inteiros
sem conferir essa lista. Fontes e PDFs mantêm URLs estáveis e revalidação, sem cache imutável.

## Rotas, headers e indexação

`public/_redirects` usa proxy 200 exato das URLs públicas para os HTMLs, pois o Worker
usa `assets.html_handling: none`. `next.config.ts` tem rewrites equivalentes no Next.
A CSP é exclusiva destas apresentações: scripts e fontes locais, SVG e estilos inline;
sem tags, analytics, formulário próprio ou chamadas externas. O link de proposta navega
para o formulário já existente.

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

## PDFs aprovados em 15/12/2026

A coordenação liberou os arquivos após revisão independente dos links e do rodapé.
Hashes SHA256 das cópias públicas:

- `semog-condominios.pdf`:
  `3b04f61ea05b9fda5637e7d102687cfaab96a2d1e22971a947890d620d6f8bb9`
- `semog-construtoras.pdf`:
  `d359718f10aabef5a88737004a878683d5ba6fb276878b811998d099d1a353c3`
