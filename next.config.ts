import { withSentryConfig } from '@sentry/nextjs/config'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  experimental: {
    // CSS dentro do HTML em vez de arquivo à parte. Em 4G simulado o arquivo de
    // estilo disputava a conexão com as fontes e o Turnstile e segurava a primeira
    // pintura em ~3,3 s. Quem chega pelo anúncio é visita nova, sem cache.
    inlineCss: true,
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
      {
        // Fotos das atividades do Semog Experience, servidas de `/public` em
        // vez do bucket (ver `LOCAL_BY_FILENAME` em `content/media.ts`).
        // `localPatterns` é allow-list: sem esta entrada o `next/image`
        // recusa o caminho e a página inteira quebra em runtime.
        pathname: '/media/experience/**',
      },
      {
        // Foto da equipe (página A Semog).
        pathname: '/media/equipe/**',
      },
      {
        // Fotos das cidades (home e A Semog).
        pathname: '/media/cidades/**',
      },
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'qvxlkovrxfqigeaopvui.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
  async rewrites() {
    return ['condominios', 'construtoras'].map((publico) => ({
      source: `/para-${publico}`,
      destination: `/apresentacoes-comerciais/${publico}.html`,
    }))
  },
  async headers() {
    // Baseline security headers + CSP. The CSP is intentionally permissive on
    // 'unsafe-inline'/'unsafe-eval' and img/font/connect sources because the
    // Payload admin (/admin) and Next's own hydration bootstrap inject inline
    // scripts/styles that a strict `script-src 'self'` would block. Further
    // hardening (nonces, dropping unsafe-*) is deferred.
    //
    // `https://challenges.cloudflare.com` (Plan 4b Task 3) is Cloudflare
    // Turnstile's domain: `script-src` loads its `api.js`, `frame-src` is the
    // widget's own iframe, `connect-src` covers the XHR/fetch the widget does
    // from the top frame. Without all three the widget is silently blocked
    // by CSP (script won't load, or the iframe/its network calls get
    // refused) — verified empirically with no CSP violations after adding
    // these (see Task 3 report).
    //
    // `https://*.sentry.io` (Plan 4c Task 1) is where the browser SDK sends
    // error/performance events. DSN is deferred — without it the SDK is
    // disabled and never calls out — but the CSP allowance is added now so
    // nothing needs touching again once a DSN lands.
    //
    // `https://www.googletagmanager.com` + `https://*.google-analytics.com` +
    // `https://*.analytics.google.com` (GA4 / Consent Mode): `script-src` carrega
    // o `gtag.js`; `connect-src` cobre os hits do `/g/collect` (fetch/beacon);
    // `img-src` o pixel de fallback. SEM esses domínios o CSP bloqueia o gtag
    // INTEIRO → 0 page_view e 0 generate_lead no GA4 (bug corrigido 2026-07-23,
    // confirmado: 2.351 sessões / 0 pageviews em 28 dias por causa disso).
    //
    // Segunda rodada do MESMO bug (medida no browser em 2026-09-28, nas quatro
    // páginas, contra a CSP que estava no ar): em 11/09 o Consent Mode passou a
    // CONCEDER os sinais fora da Europa, e o gtag começou a chamar endpoints que
    // antes nem tentava. A CSP não acompanhou, e o bloqueio é SILENCIOSO — nada
    // quebra na tela, só o dado não chega. Os três hosts que faltavam:
    //
    // · `https://analytics.google.com` — o `/g/collect` do GA4 (`page_view`,
    //   `scroll`). A linha já trazia `https://*.analytics.google.com`, e é o erro
    //   clássico: em CSP o curinga cobre SUBDOMÍNIO e não cobre o domínio nu. O
    //   curinga fica, porque o GA4 regionaliza em `region1.analytics.google.com`.
    // · `https://stats.g.doubleclick.net` — o `/g/collect` que casa a sessão do
    //   GA4 com o cookie do DoubleClick; é o que alimenta o remarketing.
    // · `https://ad.doubleclick.net` — o `/ccm/s/collect`. `googleads.` e `td.`
    //   do mesmo domínio já estavam liberados; este não.
    //
    // Todo host de coleta aparece nas DUAS diretivas (`connect-src` e `img-src`)
    // porque o gtag chama o mesmo endpoint por fetch e por pixel conforme o que
    // o navegador oferece — o `ccm/s/collect` apareceu bloqueado das duas formas
    // na mesma carga (`fmt=8` em connect, `fmt=3` em img), e é justamente essa
    // assimetria que deixou o bloqueio passar despercebido por duas semanas.
    //
    // Terceira rodada (observada no Chromium no fim de outubro/2026): o gtag do
    // Google Ads chama `https://www.googleadservices.com/pagead/set_partitioned_cookie`
    // por fetch e por pixel, e o host só estava em `script-src`. A doc oficial
    // (developers.google.com/tag-platform/security/guides/csp, seção Google Ads)
    // pede `www.googleadservices.com` em `script-src`, `img-src` e `connect-src`.
    // Na mesma revisão entraram as outras duas lacunas que a doc aponta:
    // `www.google.com.br` em `connect-src` (o `www.google.<TLD>` do Ads) e
    // `www.googletagmanager.com` em `frame-src` (pedido nas seções Google
    // Analytics, Google Ads e User Data).
    // RD: bibliotecas do loader e os coletores de navegação; fontes e limites em docs/rd-station.md.
    // Somente o coletor de formulários: sem conversões genéricas nem gateway de diagnóstico.
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "frame-src 'self' https://challenges.cloudflare.com https://td.doubleclick.net https://bid.g.doubleclick.net https://www.googletagmanager.com",
      "object-src 'none'",
      "img-src 'self' data: blob: https://pageview-notify.rdstation.com.br https://qvxlkovrxfqigeaopvui.supabase.co https://www.googletagmanager.com https://*.google-analytics.com https://analytics.google.com https://*.clarity.ms https://c.bing.com https://www.google.com https://www.google.com.br https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com",
      "media-src 'self' https://qvxlkovrxfqigeaopvui.supabase.co blob:",
      "font-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://d335luupugsy2.cloudfront.net https://d1sag09wwfbul8.cloudfront.net https://challenges.cloudflare.com https://www.googletagmanager.com https://*.clarity.ms https://www.googleadservices.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com",
      "connect-src 'self' https://event-api.rdstation.com.br/v2/form_integrations https://popups.rdstation.com.br https://pageview-notify.rdstation.com.br https://event-harbor.rdstation.com https://qvxlkovrxfqigeaopvui.supabase.co https://challenges.cloudflare.com https://*.sentry.io https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://*.clarity.ms https://c.bing.com https://www.google.com https://www.google.com.br https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://ad.doubleclick.net https://pagead2.googlesyndication.com",
    ].join('; ')

    // Indexação DESLIGADA por padrão (ambiente de teste): emite
    // `X-Robots-Tag: noindex, nofollow` em TODAS as respostas, então o site não
    // aparece no Google. Só habilita indexação quando `SITE_ALLOW_INDEX==='true'`
    // (setar essa env só no launch real do domínio de produção).
    const allowIndex = process.env.SITE_ALLOW_INDEX === 'true'

    const presentationCsp =
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"

    return [
      {
        source: '/(.*)',
        headers: [
          ...(allowIndex
            ? []
            : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
      ...['/para-condominios', '/para-construtoras', '/apresentacoes-comerciais/:path*'].map((source) => ({
        source,
        headers: [{ key: 'Content-Security-Policy', value: presentationCsp }],
      })),
      {
        // O Next serve /public com `public, max-age=0, must-revalidate`, o que
        // faz o browser revalidar cada clipe a cada volta do ciclo do hero e
        // rebaixar o arquivo inteiro. Cache longo corta esse re-download —
        // MAS os nomes dos arquivos são semânticos (`recife.mp4` etc.), não
        // versionados por hash/conteúdo. Trocar um clipe no lugar (mesmo
        // nome, conteúdo novo) faz visitantes recorrentes ficarem até 1 ano
        // com o clipe antigo, sem forma de invalidar. Pra trocar um clipe:
        // renomear o arquivo E atualizar as 3 listas que citam o nome —
        // `HERO_SEQUENCE` (`src/blocks/Hero/Component.tsx`), `SRC` do script
        // de poster (`scripts/gen-hero-poster.mjs`) e `CLIP_FILES` do e2e
        // (`tests/e2e/hero-video.e2e.spec.ts`).
        source: '/hero/:file*.mp4',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        // Mesma regra (e mesma ressalva de nome semântico) para os vídeos de
        // fundo dos blocos servidos do repositório. Para trocar o clipe: renomear o
        // arquivo e atualizar `LOCAL_BY_FILENAME` em `content/media.ts`.
        source: '/media/:file*.mp4',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // Logo do e-mail do código da 2ª via (enviado pelo semogapp); o proxy de
      // imagem do Gmail e os outros clientes buscam daqui. Cache de um dia, sem
      // `immutable`: o nome é semântico e o arquivo pode ser trocado no lugar.
      // Caminho EXATO, não curinga: a regra de `headers()` vale também para o
      // 404, e um endereço errado não pode ficar um dia em cache. As duas
      // grafias porque o `@` pode chegar codificado (`%40`) e o `source` casa
      // o caminho como veio. Outra imagem de e-mail entra com o próprio caminho.
      ...['/email/semog-logo-claro@2x.png', '/email/semog-logo-claro%402x.png'].map(
        (source) => ({
          source,
          headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
        }),
      ),
      // Logo azul dos e-mails marketing (RD Station). Mesma regra do logo acima:
      // caminho exato, cache de um dia, arquivo trocável no lugar.
      {
        source: '/email/semog-logo-azul.png',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      },
      // HTML do e-mail da Black Friday 2026, publicado só para o RD Station importar.
      // Fora do Google: é peça de campanha, não página do site.
      {
        source: '/email/black-friday-2026.html',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
  async redirects() {
    return [
      // Apex → www. O site é canônico em www.semog.com.br (canonical/OG/sitemap
      // em src/lib/seo.ts), então todo acesso ao domínio raiz faz 301 pro www.
      // A condição `host` restringe ao apex — não afeta o próprio www nem os
      // domínios *.vercel.app (preview/prod interno). Roda no edge da Vercel,
      // antes da app.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'semog.com.br' }],
        destination: 'https://www.semog.com.br/:path*',
        permanent: true,
      },
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/semog.html', destination: '/semog', permanent: true },
      { source: '/solucoes.html', destination: '/solucoes', permanent: true },
      {
        source: '/administracao-de-condominios.html',
        destination: '/administracao-de-condominios',
        permanent: true,
      },
      // Páginas aposentadas em 30/12/2026. A da Black Friday é temporária: o
      // endereço pode voltar a ser usado na próxima campanha.
      { source: '/garante', destination: '/solucoes', permanent: true },
      { source: '/garante.html', destination: '/solucoes', permanent: true },
      { source: '/black-friday', destination: '/', permanent: false },
      { source: '/incorporadoras.html', destination: '/incorporadoras', permanent: true },
      { source: '/blog.html', destination: '/blog', permanent: true },
      { source: '/contato.html', destination: '/contato', permanent: true },
      { source: '/proposta.html', destination: '/proposta', permanent: true },
      {
        source: '/administradora-de-condominios-recife.html',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/administradora-de-condominios-joao-pessoa.html',
        destination: '/administradora-de-condominios-joao-pessoa',
        permanent: true,
      },
      {
        source: '/administradora-de-condominios-campina-grande.html',
        destination: '/administradora-de-condominios-campina-grande',
        permanent: true,
      },
      {
        source: '/administradora-de-condominios-belem.html',
        destination: '/administradora-de-condominios-belem',
        permanent: true,
      },
      { source: '/privacidade.html', destination: '/privacidade', permanent: true },
      { source: '/termos.html', destination: '/termos', permanent: true },
      { source: '/guia.html', destination: '/', permanent: true },

      // ── Migração do WordPress antigo (www.semog.com.br) → 301 (permanent:true
      // = 308, tratado como permanente pelo Google) pras novas URLs. Origens sem
      // barra final (o Next normaliza a barra do WP). Lista tirada do sitemap do
      // WordPress (jul/2026). Home `/`, `/proposta` e `/blog` mantêm o caminho.

      // Landings de unidade: /locais/... → /administradora-de-condominios-*
      {
        source: '/locais/semog-administradora-de-condominios-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/locais/semog-administradora-de-condominios-joao-pessoa',
        destination: '/administradora-de-condominios-joao-pessoa',
        permanent: true,
      },
      {
        source: '/locais/semog-administradora-de-condominios-campina-grande',
        destination: '/administradora-de-condominios-campina-grande',
        permanent: true,
      },
      {
        source: '/locais/semog-administradora-de-condominios-belem',
        destination: '/administradora-de-condominios-belem',
        permanent: true,
      },

      // Páginas institucionais
      { source: '/sobre', destination: '/semog', permanent: true },
      // `/domestica` (gestão de doméstica) não tem página equivalente — mando pra
      // Soluções. Ajustar se preferir outro destino.
      { source: '/domestica', destination: '/solucoes', permanent: true },

      // Posts antigos COM tema correspondente → post novo mais próximo
      {
        source: '/acabe-com-a-inadimplencia-de-seu-condominio',
        destination: '/blog/inadimplencia-condominio-o-que-a-lei-permite',
        permanent: true,
      },
      {
        source: '/assembleias-virtuais-apos-pandemia',
        destination: '/blog/assembleia-virtual-validade-juridica',
        permanent: true,
      },
      // Apontava para o post de previsão orçamentária, que é outro assunto;
      // a página de prestação de contas existe desde 30/07/2026.
      {
        source: '/prestacao-de-contas-do-condominio',
        destination: '/prestacao-de-contas-condominio',
        permanent: true,
      },
      {
        source: '/despesas-ordinarias-e-extraordinarias-entenda-a-diferenca',
        destination: '/blog/fundo-reserva-quanto-guardar-por-mes',
        permanent: true,
      },
      {
        source: '/3-tipos-barulho-condominio-lei-silencio',
        destination: '/blog/areas-lazer-regras-de-uso',
        permanent: true,
      },
      // Não há post sobre barulho; o de áreas de lazer é o mais próximo (tem a
      // seção "Horário de silêncio"). 301 explícito, pedido na revisão de SEO
      // de 22/10/2026 — ainda recebia impressões no GSC.
      {
        source: '/o-vizinho-insiste-no-som-alto-no-fim-de-semana-saiba-o-que-fazer',
        destination: '/blog/areas-lazer-regras-de-uso',
        statusCode: 301,
      },
      // Artigo da antiga central de ajuda (respondia 404 e ainda recebia
      // impressões). Não há página de portaria; a de software de gestão é a que
      // descreve o app, onde a portaria aparece. O id casa com ou sem o acento.
      {
        source: '/support/solutions/articles/:artigo(43000606769-[^/]+)',
        destination: '/software-de-gestao-condominial',
        statusCode: 301,
      },

      // Demais posts antigos (sem correspondência direta) → índice do blog
      { source: '/qual-o-prazo-para-guarda-de-documentos-em-condominio', destination: '/blog', permanent: true },
      { source: '/economia-de-energia-condominio-5-dicas', destination: '/blog', permanent: true },
      { source: '/inspecao-predial-5-coisas-sindico-deve-saber', destination: '/blog', permanent: true },
      { source: '/cigarros-eletronicos-condominio-permitido', destination: '/blog', permanent: true },
      { source: '/8-dicas-lidar-latidos-cachorro-condominio-copy', destination: '/blog', permanent: true },
      { source: '/precisamos-falar-sobre-a-acessibilidade-nos-condominios', destination: '/blog', permanent: true },
      {
        source: '/mudancas-na-legislacao-de-sst-entenda-os-impactos-nos-condominios',
        destination: '/blog',
        permanent: true,
      },
      { source: '/imovel-e-um-bom-investimento', destination: '/blog', permanent: true },
      { source: '/9-dicas-para-cuidar-da-saude-do-condominio', destination: '/blog', permanent: true },
      {
        source: '/saiba-como-aplicar-corretamente-advertencia-e-multa-de-condominio',
        destination: '/blog',
        permanent: true,
      },
      { source: '/checklist-para-comecar-2021-com-pe-direito', destination: '/blog', permanent: true },

      // Páginas de categoria do WordPress (qualquer uma) → índice do blog
      { source: '/category/:slug*', destination: '/blog', permanent: true },

      // ── Endereços que respondiam 404 em produção (conferido por curl em
      // 16/09/2026). Grafias erradas de `/experience` que circularam na
      // divulgação do evento: `/expiriencae` já trouxe DUAS inscrições de gente
      // que bateu no 404 e insistiu — quem desistiu não deixou rastro.
      { source: '/expiriencae', destination: '/experience', permanent: true },
      { source: '/experiencae', destination: '/experience', permanent: true },
      { source: '/expirience', destination: '/experience', permanent: true },
      { source: '/experiencia', destination: '/experience', permanent: true },

      // Variantes antigas do slug de administração que o Google ainda serve em
      // primeira posição. Vão para a landing DE RECIFE, não para a página
      // genérica de serviço: quem busca com o nome da cidade tem intenção
      // local, e é a landing que responde a isso — formulário já na cidade
      // certa, endereço e telefone da unidade, JSON-LD de LocalBusiness. Neste
      // ciclo, três das cinco propostas entraram por landing de cidade.
      {
        source: '/administracao-condominio-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/administracao-de-condominios-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/administracao-condominios-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/administracao-condominial-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },

      // O slug das landings é plural (`condominios`), mas "administradora de
      // condomínio" é como o serviço é falado e escrito — quem remonta o
      // endereço de memória, de material impresso ou de um link antigo erra
      // para o singular e bate em 404. Conferido por curl em 28/09/2026: as
      // QUATRO cidades respondiam 404 no singular, nenhuma tinha cobertura.
      //
      // Só a grafia em minúsculas. A caixa alta (`/Administradora-de-...`)
      // também responde 404 e foi considerada: o matching do Next é sensível a
      // caixa e não tem como desligar isso aqui, então cobrir de verdade seria
      // normalizar no middleware. Descartado por ora — nenhuma variante com
      // maiúscula tem impressão no Search Console, e não se troca a
      // arquitetura por caso hipotético. Se um dia aparecer tráfego assim
      // (foi o que aconteceu com o QR do folder), o lugar do conserto é lá.
      {
        source: '/administradora-de-condominio-recife',
        destination: '/administradora-de-condominios-recife',
        permanent: true,
      },
      {
        source: '/administradora-de-condominio-joao-pessoa',
        destination: '/administradora-de-condominios-joao-pessoa',
        permanent: true,
      },
      {
        source: '/administradora-de-condominio-campina-grande',
        destination: '/administradora-de-condominios-campina-grande',
        permanent: true,
      },
      {
        source: '/administradora-de-condominio-belem',
        destination: '/administradora-de-condominios-belem',
        permanent: true,
      },

      // Belém repetindo o caso de Recife logo acima: das 58 URLs próprias que
      // o Search Console registra com impressão nos últimos 90 dias, esta é a
      // ÚNICA que ainda responde 404 — o Google serve o endereço e a visita
      // morre. As outras combinações de grafia por cidade não aparecem no GSC;
      // sem o Google servindo o endereço, não há de onde vir a visita.
      {
        source: '/administracao-de-condominios-belem',
        destination: '/administradora-de-condominios-belem',
        permanent: true,
      },
    ]
  },
}

// Source-map upload (and every other build-time Sentry step that needs
// credentials) only runs when `SENTRY_AUTH_TOKEN` is set — without it the
// bundler plugin skips the upload and lets the build finish. This keeps
// `pnpm build` green with an empty Sentry env, which is the state until a
// DSN + auth token are provisioned. `org`/`project` belong to the same
// gate: the plugin also skips the upload when either one is missing, so
// they are hardcoded here rather than read from the environment.
//
// No `silent`: the plugin already defaults to not silent, and the warning
// it prints when a credential is missing is the only signal that the setup
// is half-configured — a skipped upload is otherwise invisible until
// someone notices the missing release in Sentry. Leaving the option out
// keeps that warning in the build log.
//
// `widenClientFileUpload` widens the client upload from
// `static/chunks/{app,pages}/**` to all of `static/chunks/**`. Components
// used by several routes (`PropostaForm` has three call sites) get hoisted
// into shared chunks at the root of `static/chunks`, which the narrower
// default leaves without source maps — precisely the code whose stack
// traces we need readable. Costs some build time.
//
// No `hideSourceMaps`: the option no longer exists in v10. The client build
// already defaults to `hidden-source-map`, and the SDK deletes the client
// `.map` files after uploading them.
export default withSentryConfig(nextConfig, {
  widenClientFileUpload: true,
  org: 'semog',
  project: 'semogsite',
})
