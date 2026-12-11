import 'server-only'

import { getCloudflareContext } from '@opennextjs/cloudflare'
import { attachDatabasePool } from '@vercel/functions'
import { Pool, type QueryResultRow } from 'pg'
import { conexaoComTls } from './db-tls'

/**
 * Pool `pg`: no Worker usa Hyperdrive direto ao Supabase; na Vercel mantém
 * `DATABASE_URI` (legado atrás do HAProxy). `submit-form.ts`, os crons do
 * Ads e do Exact, o rastreio de WhatsApp e de QR leem e
 * escrevem `cms.*` por aqui. `server-only` garante que este módulo (e a
 * connection string) nunca vá pro bundle do client.
 *
 * Em transição: com `SITE_API_ATIVO=true`, o rastreio de WhatsApp e de QR
 * passa pela Data API (`siteApi.ts`) em vez deste pool.
 *
 * Na Vercel, singleton em nível de módulo: Next.js reusa o módulo entre invocações de
 * uma mesma instância de servidor (dev com HMR é a exceção — ver
 * `globalThis` abaixo), então criar o `Pool` uma vez aqui e reexportar evita
 * abrir uma conexão nova por request, o que esgotaria rápido as conexões do
 * Supabase. No Worker cada operação obtém seu pool sem reuso de socket;
 * o pool persistente é responsabilidade do Hyperdrive.
 */
const globalForPool = globalThis as unknown as { __cmsLeadsPool?: Pool }

/**
 * Quanto um client devolvido ao pool fica aberto esperando reuso antes de o
 * `pg` fechá-lo. É o default do `pg-pool`, escrito aqui porque passou a ter um
 * segundo efeito: o `attachDatabasePool` lê este valor e mantém a função viva
 * por ele (+100ms) depois de cada `release` — ver `createPool`.
 */
const OCIOSO_MS = 10_000

/**
 * Teto para conseguir uma conexão pronta: esperar um client livre no pool E
 * abrir uma nova (TCP, TLS, autenticação). Sem ele, um backend que aceita a
 * conexão e não responde pendura o `connect` até o limite da função na Vercel —
 * e o e-mail de socorro do lead (`submit-form.ts`) nunca chega a sair.
 *
 * **Acima dos 5s do `lock_timeout` do Experience, de propósito.** Enquanto
 * inscrições disputam a trava de vagas elas seguram conexões, e um Contato pode
 * esperar ~4s por um client livre (medido, ver `gravarInscricaoDoExperience`).
 * Um teto abaixo disso trocaria essa espera rara por um lead "não gravado".
 */
const CONEXAO_MS = 8_000

/**
 * Teto de cada consulta, medido do lado do cliente (`query_timeout` do `pg`:
 * a promise rejeita com `Query read timeout`). Cobre o "conectou e o servidor
 * parou de responder". Precisa ser maior que o `lock_timeout` de 5s da
 * transação do Experience, senão cortaria a espera legítima pela trava antes
 * do próprio Postgres. `statement_timeout` (do lado do servidor) não entra:
 * vai como parâmetro de inicialização, e o pooler da Supabase atrás do HAProxy
 * não foi testado com ele.
 */
const CONSULTA_MS = 12_000

function createPool(): Pool {
  const cloudflare = process.env.CLOUDFLARE_WORKERS === 'true'
  const hyperdrive = cloudflare ? getCloudflareContext().env.HYPERDRIVE : undefined
  if (cloudflare && !hyperdrive) {
    throw new Error('HYPERDRIVE não configurado; Worker não usa o proxy legado da VPS')
  }
  const newPool = new Pool({
    // TLS verificado (cadeia e nome) contra as raízes da Supabase embutidas em
    // `db-tls.ts`, que também tira da URI qualquer `sslmode` — com ele o `pg`
    // descartaria o objeto `ssl` em silêncio.
    ...(hyperdrive
      ? { connectionString: hyperdrive.connectionString }
      : conexaoComTls(process.env.DATABASE_URI)),
    // Sockets pertencem à requisição no Workers. O Hyperdrive mantém o pool
    // de origem; cada release fecha a conexão local, inclusive após transação.
    ...(cloudflare ? { maxUses: 1 } : {}),
    // Pool pequeno: cada instância da função tem o seu, e o Supabase atrás do
    // HAProxy tem poucas conexões para dividir entre todas elas.
    max: 5,
    idleTimeoutMillis: OCIOSO_MS,
    connectionTimeoutMillis: CONEXAO_MS,
    query_timeout: CONSULTA_MS,
  })

  // A conexão passa pelo proxy HAProxy da VPS, que derruba conexões ociosas
  // do backend por timeout. Quando isso acontece com um client ocioso do
  // pool, o `pg` emite `'error'` no próprio `Pool` — e um `EventEmitter` sem
  // listener pra `'error'` lança exceção não capturada (derrubaria a
  // instância serverless / causaria 500 intermitente no caminho do form).
  // Registrar aqui, uma única vez por instância do `Pool` (dentro de
  // `createPool`, não a cada import do módulo), evita tanto o crash quanto
  // listeners duplicados no reload de HMR (`MaxListenersExceededWarning`).
  newPool.on('error', (err) => {
    console.error('[db] erro em client ocioso do pool', err)
  })

  // **Sem isto, a conexão fica presa por ~1h.** A Vercel suspende a função
  // assim que a resposta sai, e com ela o timer de `idleTimeoutMillis` do
  // `pg-pool`: o client ocioso nunca é fechado, o socket fica aberto do lado
  // do HAProxy até o timeout dele derrubar (sessão `cD` no log). A cada
  // `release`, `attachDatabasePool` pede à Vercel (`waitUntil`) que mantenha a
  // instância viva o tempo do ocioso, para o `pg` fechar o client ele mesmo.
  // Fora da Vercel (dev, testes, build — sem `VERCEL_URL`/`VERCEL_REGION`) ele
  // só registra o ouvinte de `release`, que não faz nada.
  if (!cloudflare) attachDatabasePool(newPool)

  return newPool
}

/**
 * Em dev, o HMR do Next recarrega este módulo a cada edição — sem guardar o
 * `Pool` em `globalThis`, cada reload criaria um pool novo (e vazaria as
 * conexões dos anteriores, que nunca são fechadas). Em produção o módulo só
 * carrega uma vez por instância, então isso é só uma rede de segurança.
 */
let poolLegado: Pool | undefined

export function getPool(): Pool {
  if (process.env.CLOUDFLARE_WORKERS === 'true') return createPool()
  poolLegado ??= globalForPool.__cmsLeadsPool ?? createPool()
  if (process.env.NODE_ENV !== 'production') globalForPool.__cmsLeadsPool = poolLegado
  return poolLegado
}

/** Testes/build sem binding nem URI não consultam Postgres. */
export function bancoConfigurado(): boolean {
  if (process.env.DATABASE_URI) return true
  if (process.env.NEXT_PHASE === 'phase-production-build') return false
  return process.env.CLOUDFLARE_WORKERS === 'true' && Boolean(getCloudflareContext().env.HYPERDRIVE)
}

/**
 * Helper fino sobre `pool.query` — ponto único de acesso ao Postgres pra
 * quem for ler/escrever `cms.*` (submit-form, crons do Ads e do Exact).
 * Sempre qualificar as tabelas como `cms.<tabela>` nas queries (schema
 * privado, não exposto pelo PostgREST do Supabase — ver `db/leads.sql`).
 */
export function query<T extends QueryResultRow = QueryResultRow>(text: string, params?: unknown[]) {
  return getPool().query<T>(text, params)
}
