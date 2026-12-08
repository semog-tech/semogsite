# Migração Vercel → Cloudflare — 08/12/2026

Status: implementação em branch, revisão concluída para homologação isolada.
**Deploy bloqueado pelo Workers Free; Leandro precisa ativar Workers Paid.**
Domínio principal e projeto Vercel preservados.

## Plano e esforço

[SUPOSIÇÃO] 3–5 dias de engenharia, incluindo adaptação (1–2), homologação e
comparação (1–2), revisão e corte acompanhado (1). Acesso, contratação e observação
de estabilidade não estão incluídos nesse prazo. Nenhum corte antes da revisão.

1. Atualizar Next 16.2.6 para uma versão aceita pelo adaptador atual. O pacote
   `@opennextjs/cloudflare@1.20.20` exige `next >=16.4.5` na linha 16; não ignorar
   o peer dependency nem escolher um adaptador antigo para contornar segurança.
2. Adicionar configuração OpenNext, Wrangler, assets e entrypoint próprio. Usar
   `nodejs_compat`; testar no workerd, além do Next em Node.
3. Banco: Hyperdrive → Supabase, com `cms_user`, TLS verificado e cache de consultas
   desligado (vagas, filas e leases exigem dados atuais). A origem não pode apontar
   para o HAProxy da DigitalOcean. Pool por operação no Worker, `maxUses: 1`,
   preservando a conexão durante cada transação do Experience.
4. KMS: manter o código legado para a Vercel e usar `SITE_API_ATIVO=false` no Worker;
   QR e WhatsApp usam o banco via Hyperdrive. Não copiar OIDC Vercel para segredo
   permanente nem usar `service_role`. A migração não exige alterar grants/schema.
5. `@vercel/functions`: registro de pool somente no runtime legado. `next/after`
   continua via OpenNext/`waitUntil`; há somente 30 s depois da resposta. Filas
   persistentes precisam comprovar recuperação se o envio CRM/Marketing exceder.
6. Crons: entrypoint `scheduled` encaminha para as rotas existentes e verifica
   status. Preservar `0 6 * * *` e `15 * * * *`, ambos UTC (03:00 e minuto 15 em
   Fortaleza). Testes manuais primeiro; habilitar agendamento somente no corte,
   desligando o antigo para não duplicar conversões nem retries.
7. Imagens: binding `IMAGES`, mantendo `remotePatterns` e `localPatterns` do Next;
   `sharp` fica para geração local/build, não para otimização nativa no Worker.
   Testar Supabase, arquivos públicos, imagens antigas e OG. `/api/media/file`
   consta na allow-list, mas não existe como Route Handler neste checkout:
   conferir se algum conteúdo ainda aponta para lá antes do corte.
8. Sentry: atualizar SDK para integração Cloudflare documentada (entrypoint desde
   11.6.0), manter hooks Next e filtros de dados sensíveis. Provar evento servidor,
   navegador e sourcemaps; build sem credenciais não prova entrega ao Sentry.
   Implementado com Sentry 11.24.0. `withSentryConfig` agora vem de
   `@sentry/nextjs/config`, e o entrypoint usa `@sentry/nextjs/cloudflare`.
9. Rodar portões CI, e2e, build OpenNext, preview Wrangler e Chrome. Depois subir
   `novo.semog.com.br` sem indexação nem credenciais de produção. Comparar páginas,
   redirecionamentos, canonical, CSP/consentimento, vídeos e formulários com Vercel.
   Envios só para identidade interna; CRM/Ads contra serviços isolados/fixtures.
10. Revisão independente, plano de retorno conferido, corte de DNS/domínios e
    monitoramento. Manter Vercel pronta para retorno até estabilidade comprovada.

## Custo mensal estimado

| Serviço | Estimativa e hipótese |
| --- | --- |
| Workers Paid | US$ 5/mês; inclui 10 milhões de requests e 30 milhões de ms de CPU |
| Hyperdrive | Incluído em Workers Paid, sem cobrança adicional por consulta |
| Assets estáticos | Requests e transferência sem cobrança de Workers |
| Images | Até 5.000 transformações únicas/mês gratuitas; no plano pago, excedente de US$ 0,50/1.000 |
| Cache R2/ISR | [A CONFIRMAR] consumo e ativação de R2; não presumir assinatura habilitada |
| Supabase, SendGrid, Sentry, Google/RD | Custos existentes continuam; fora desta estimativa |

[SUPOSIÇÃO] Orçamento inicial de hospedagem: **US$ 5–10/mês**, condicionado ao
tráfego/CPU, cache e imagens medidos na homologação. Não é teto nem cotação fixa.
Excedente Workers: US$ 0,30/milhão de requests e US$ 0,02/milhão de ms de CPU.
Economia estimada contra os US$ 77 informados: US$ 67–72/mês depois de encerrar a
cobrança Vercel; durante a convivência, as duas plataformas podem cobrar.

## Limites e independência

Limites consultados em 08/12/2026: 128 MB por isolate, seis conexões de saída
simultâneas, asset individual de 25 MiB e inicialização de até 1 s. Medir o bundle
e validar limites com o Wrangler instalado: documentação e planos podem mudar.
Crons têm até 15 minutos de duração; `maxDuration` Next não configura Workers.
Arquivos públicos deste checkout: cerca de 5 MB, nenhum acima de 25 MB.

Páginas e captação devem funcionar com DigitalOcean indisponível. A **2ª via**
continua chamando o semogapp hospedado lá: testar a mensagem de indisponibilidade,
sem prometer continuidade dessa operação. O site não passa a replicar o semogapp.
Testar também falha de banco com e-mail de recuperação interno e sem falso sucesso.
Usar `CF-Connecting-IP` somente no Worker para impedir spoofing de `X-Forwarded-For`.

## Implementação e comandos de homologação

Next 16.4.5 e OpenNext 1.20.20. O `worker.ts` envolve o handler OpenNext com Sentry
e acrescenta `scheduled`; o alias `#opennext-worker` aponta para o JS gerado no
Wrangler e para uma declaração pequena no TypeScript, evitando que o tsc tente
inferir os megabytes de JavaScript gerado após um build.

`next-mdx-remote` foi removido: usava `new Function` na requisição e falhou com
`EvalError` no workerd, mesmo depois do build verde. `scripts/build-mdx.mjs`
compila os 15 documentos MDX (blog e textos legais) antes do Next, sem depender de
disco nem gerar código no Worker. `.generated/` não é versionado; `postinstall`,
`build`, `dev` e `devsafe` o regeneram. Conteúdo novo exige reiniciar dev ou rebuild.

```sh
pnpm install --offline --frozen-lockfile
pnpm cf:build
pnpm cf:preview
```

Preview escuta somente `127.0.0.1:8787`. Os vars de Wrangler deixam banco, e-mail,
Marketing, Exact e 2ª via desligados, com Turnstile oficial de teste. Não coloque
segredos de produção em `.dev.vars`. O script `cf:build` força noindex e chave
pública de teste: **não usar esse comando para construir o corte de produção**.
Preparar configuração e comando próprios de produção depois da homologação.

```sh
curl 'http://127.0.0.1:8787/cdn-cgi/handler/scheduled?cron=0+6+*+*+*'
curl 'http://127.0.0.1:8787/cdn-cgi/handler/scheduled?cron=15+*+*+*+*'
```

No preview essas chamadas comprovam o dispatcher e a trava, não execução real das
filas. O cron ativo propaga status não-2xx como erro do agendador. Antes do corte,
validar também as funções contra dados isolados e serviços internos, depois
habilitar `CRONS_ATIVOS=true` e os dois Cron Triggers ao desativar os antigos.

## Acessos e publicação

`wrangler whoami` reconheceu o login existente. O token não permite consultar
assinaturas (`GET accounts/:id/subscriptions`: 403). A tentativa de deploy confirmou
Workers Free: API recusou o upload com código **100328**, "CPU limits are not
supported for the Free plan". Não remover o limite para contornar a contratação.
Leandro precisa ativar [Workers Paid](https://dash.cloudflare.com/a9959a039e41de0bb98d0cf49e461f3b/workers/plans)
(US$ 5/mês); a publicação parou sem contratar nada.
Não executar login, contratar plano, ativar produto pago ou criar conta em nome do
Leandro. Parar e avisar se qualquer uma dessas etapas for necessária.

O login existente permitiu listar Hyperdrive (nenhuma configuração) e os buckets
R2 existentes. Criado e confirmado no catálogo `semogsite-preview-cache`, exclusivo
da homologação. R2 já estava habilitado; não foi contratada assinatura nova.

`vercel env pull --environment production --project semogsite` retornou 33 valores
como `[SENSITIVE]`. Entre eles: `DATABASE_URI`, SendGrid, KMS, `CRON_SECRET`,
credencial Google e segredo da 2ª via. Nenhum placeholder foi provisionado como
segredo real. O arquivo temporário da exportação foi removido.

Para concluir as integrações, disponibilizar os segredos por meio seguro e um
banco isolado para testes de escrita. Não enviar leads de teste a `cms.leads` de
produção nem ativar CRM/Marketing/Ads no preview. Para Hyperdrive de produção,
usar `cms_user` direto ao Supabase, `--caching-disabled`, validar certificado de
origem (`verify-full` com CA Supabase) e confirmar consultas reais antes do corte.

O workflow e `vercel.json` permanecem intactos durante a preparação. Merge na
main ainda publica Vercel: não mergear esta frente antes da verificação completa.

## Verificação desta entrega

- Instalação offline com lockfile congelado passou; postinstall gerou os 15 MDX.
- Biome passou (346 arquivos), TypeScript sem diagnósticos e portão Server Actions
  passou (238 arquivos).
- Build OpenNext passou. O workerd abriu e 26 páginas/artigos responderam 200,
  com H1 e `noindex`. Home sem imagem quebrada após rolagem; blog e textos legais
  renderizados sem `eval`.
- Vitest completo: **992 passaram, 5 pulados** (casos de banco sem ambiente isolado).
- E2e: **65/66 passaram** na rodada completa; o orçamento do vídeo excedeu cerca
  de 46 KB. O único teste falho passou no reteste sem builds concorrentes (43,9 s).
  Não houve mudança no hero nem flexibilização do orçamento.
- Chrome: proposta chama a Server Action; sem Hyperdrive/SendGrid mostra erro e
  reabilita o botão, sem falso sucesso e sem envio externo. Comparação somente
  leitura com Vercel: título, H1, canonical, campos, fontes e cores iguais.
- Triggers locais disparados manualmente responderam 200 pela trava de preview;
  endpoints dos crons sem autenticação responderam 401. Filas reais não executadas.
- Outro agente revisou, rodou portões e 66 testes direcionados; depois confirmou
  os 8 casos Cloudflare incluindo a trava contra retorno ao proxy da VPS.
  Homologação sem integrações aprovada; **corte não aprovado**.
- Tentativa de deploy preencheu 28 entradas no bucket de cache, mas o upload do
  Worker foi recusado pelo plano Free. Não há link de homologação publicado.

Faltam: Workers Paid, publicação/checagem de `novo.semog.com.br`, credenciais e
banco isolado, prova de gravação/envio interno/retries/cron efetivo/Sentry,
Hyperdrive direto ao Supabase com TLS, configuração de produção e exercício do
retorno à Vercel. Não declarar independência da DigitalOcean antes dessas provas.

## Fontes consultadas

- [OpenNext: instalação e versões](https://opennext.js.org/cloudflare/get-started)
- [OpenNext: banco e sockets por requisição](https://opennext.js.org/cloudflare/howtos/db)
- [OpenNext: Worker customizado](https://opennext.js.org/cloudflare/howtos/custom-worker)
- [OpenNext: imagens](https://opennext.js.org/cloudflare/howtos/image)
- [Cloudflare: OpenNext e recursos suportados](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
- [Workers: preços](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers: limites](https://developers.cloudflare.com/workers/platform/limits/)
- [Hyperdrive: pg e versão mínima](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/node-postgres/)
- [Hyperdrive: preços](https://developers.cloudflare.com/hyperdrive/platform/pricing/)
- [Images: preços](https://developers.cloudflare.com/images/pricing/)
- [Sentry: Next.js no Cloudflare](https://docs.sentry.io/platforms/javascript/guides/cloudflare/frameworks/nextjs/)
- [Cloudflare: cabeçalhos e IP](https://developers.cloudflare.com/fundamentals/reference/http-headers/)
