# semogsite

Site institucional da Semog (`www.semog.com.br`): Next.js 16 + React 19 na Vercel, páginas
estáticas lidas de `content/`, e Postgres (Supabase, schema `cms`) só para o que o site grava
(leads, cliques de WhatsApp, QR). O site existe para gerar lead de síndico; SEO e Google Ads
são os canais que trazem esse lead, então regressão de indexação, de tag ou de formulário custa
dinheiro mesmo com a build verde.

## Comandos

```bash
pnpm install --frozen-lockfile
pnpm dev                                   # http://localhost:3000
pnpm exec biome ci ./src ./tests ./scripts # lint + format, só verifica (é o que a CI roda)
pnpm check                                 # Biome com --write: corrige, não serve de verificação
pnpm exec tsc --noEmit
pnpm check:server-actions                  # nenhum export de tipo em módulo 'use server'
pnpm test:int                              # Vitest em jsdom, sem banco
pnpm test:e2e                              # Playwright; sobe o `pnpm dev` sozinho
pnpm build
```

A CI (`.github/workflows/ci.yml`) roda os cinco portões acima, menos o e2e. Rode o
`pnpm test:e2e` na máquina quando mexer em página, formulário, hero ou 2ª via. Localmente ele usa
no máximo 2 workers de propósito: com mais, o teste de orçamento de bytes do vídeo do hero falha.
A CI roda em Node 24; o `.nvmrc` e o `docs/DEV.md` ainda dizem 20, então diferença que só
aparece num dos lados pode ser a versão do Node.

## Armadilhas

- **`'use server'`**: módulo com essa diretiva não exporta tipo. O TypeScript apaga o tipo, o
  Next o registra como Server Action e o módulo quebra na primeira submissão, com tsc, Vitest e
  build verdes. Já derrubou os formulários por 12 dias; o `check:server-actions` existe para isso.
- **Indexação**: produção roda com `SITE_ALLOW_INDEX=true` e não há `noindex` global. Página
  interna ou utilitária (`styleguide`, rotas de QR) declara `robots`
  explicitamente. Sem a variável (preview, CI, local) tudo sai `noindex` por `X-Robots-Tag`, e
  isso não é bug.
- **CSP** em `next.config.ts`: script ou pixel de terceiro (GTM, Google Ads, RD, Clarity) só
  funciona com o host nas diretivas certas, e host de coleta entra em `connect-src` e `img-src`.
  Bloqueio de CSP é silencioso: a conversão simplesmente para de chegar.
- **Consentimento (LGPD)**: tag de analytics e de marketing só carrega depois do aceite da
  categoria (`src/lib/consent.ts`, `src/lib/adsConsent.ts`).
- **Preview usa o banco de produção.** Formulário enviado num Preview da Vercel vira lead real e
  pode seguir para CRM e e-mail. O `webServer` do `playwright.config.ts` zera `DATABASE_URI`,
  SendGrid, `CONTACT_TO` e Exact para o e2e não gravar; integração nova que envie algo precisa
  ser zerada ali também.
- **Conteúdo**: páginas em `content/pages/*.ts`, globais (menu, rodapé, contatos) em
  `content/site.ts`, blog em `content/blog/*.mdx`, textos legais em `content/legal/`. O Payload
  saiu em jul/2026; README, `docs/DEV.md` e `.env.example` ainda o citam (`pnpm migrate`, S3,
  `DATABASE_URI_DIRECT`), e essas partes estão obsoletas: não restaure CMS, seed, geração de
  tipos nem comando de migração por causa delas.
- `_reference/` é o site estático original, congelado como referência de visual e conteúdo
  (`_reference/guia.html` traz as decisões de design). Não edite.
- O site tem identidade visual própria (Clash Display e Satoshi em `src/fonts`) e não usa o
  design system Tahoe/Caju, que nem está no `package.json`; as regras de token e shell do
  backoffice não valem aqui.

## Banco

Não há ferramenta de migração. Mudança de schema vai em `db/<data>-<nome>.sql` com o par
`.down.sql`, escrita para rodar de novo sem estrago, aplicada à mão **antes** do deploy do código
que depende dela e conferida no `information_schema`/`pg_proc`. Dois papéis não se misturam:
`cms_user` (a `DATABASE_URI` do site, dono de `cms.leads`) e `postgres` (fachadas que leem o
schema `commercial` do semogapp). Cada arquivo abre com uma guarda que aborta se o papel
conectado for o errado; algumas fachadas exigem que a migração do semogapp exista antes. Ordem e
papel de cada arquivo: `docs/DEPLOY.md`, seção 3.

## Deploy e fronteiras

- Após o corte, merge na `main` publica Workers via `deploy-producao.yml`, somente depois da CI e com `CLOUDFLARE_PRODUCTION_ENABLED=true`. Com a variável desligada o job falha explicitamente e preserva a produção Vercel. O job usa o ambiente GitHub `Production` restrito à `main`; retorno desliga a variável antes de restaurar DNS. O Deploy Hook Vercel legado não é chamado por este workflow.
- O Worker da Cloudflare envia e reconcilia conversões do Google Ads a cada seis horas
  (`0 */6 * * *` UTC, às 03h, 09h, 15h e 21h de Fortaleza), inclusive marcos RD de leads
  históricos com `crm_deal_id`. O agendamento fica em `scripts/cloudflare-production-deploy.mjs`.
  O cron legado de `vercel.json` permanece desligado. Não há cron de envio/retry ao CRM desde 11/12/2026.
- O servidor grava no CMS e envia e-mails, sem API Marketing nem criação/conciliação no RD CRM.
  O loader/captura nativa RD no navegador permanece. Não provisionar `RD_MARKETING_API_KEY`
  nem reativar os módulos legados por variável de ambiente (`docs/rd-station.md`).
- Datas e fatos institucionais da Semog em texto do site vêm de
  `docs/design/cronologia-confirmada-semog.md`; não deduza de outra fonte.

## Ferramentas de agente deste repositório

- **SEO e Core Web Vitals**: skills `seo` e `core-web-vitals` (addyosmani/web-quality-skills),
  para metadados, `robots`, sitemap, JSON-LD e LCP/INP/CLS. Medem pelo site renderizado
  (Lighthouse, trace do navegador, CrUX) e não prometem ranking; sem medição de campo, não afirme
  que uma métrica está ruim. Conselho genérico delas sobre `robots` cede às regras de indexação
  acima.
- **React e Next.js**: skills `vercel-react-best-practices` e `vercel-composition-patterns`.
- As quatro estão em `.claude/skills/`, com ponteiros para o Codex em `.agents/skills/`. São cópias
  sem alteração do upstream, registradas em `.claude/skills/UPSTREAM.md`; não edite, para
  atualizar copie de novo.

## Ao mexer em X, leia Y

- Deploy, variáveis de ambiente, migrações, domínio: `docs/DEPLOY.md`
- CRM (RD Station, Exact) e RD Marketing: `docs/rd-station.md` e `docs/CRM-RDSTATION-*.md`
- Conversões do RD CRM no Google Ads (cron `upload-ads-conversions`): `docs/ads-conversoes-rd.md`
- Formulário do topo das landings de cidade (teste A/B em curso desde 25/11/2026: leitura do
  resultado e encerramento): `docs/teste-ab-formulario.md`
- Decisões de desenho (remoção do Payload, home, Experience, lead para o CRM):
  `docs/superpowers/specs/`
- Por que o portão de Server Actions é do jeito que é: cabeçalho de
  `scripts/check-use-server-exports.mjs`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
