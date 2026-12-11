# Migração Vercel → Cloudflare — 08/12/2026

Status: homologação publicada em **https://semogsite-preview.semog-ops.workers.dev**.
Workers Paid ativado por Leandro em 08/12/2026; erro 100328 superado.
**Atualizado em 11/12: produção na Cloudflare desde 15:49:14 BRT; primeira hora de monitoração concluída sem falhas. A seção “Corte de produção — 11/12/2026” prevalece sobre o histórico.**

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
   somente `workers.dev` sem indexação nem integrações de produção. Comparar páginas,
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

## Acessos e publicação — histórico da primeira tentativa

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

Entre o merge da #35 e o corte, merge na main não publica: com
`CLOUDFLARE_PRODUCTION_ENABLED=false`, o job de deploy fica vermelho. Publicar
na Vercel exige acionar manualmente o hook legado; o workflow não o chama.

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

Na primeira entrega faltavam: Workers Paid, publicação/checagem do preview, credenciais e
banco isolado, prova de gravação/envio interno/retries/cron efetivo/Sentry,
Hyperdrive direto ao Supabase com TLS, configuração de produção e exercício do
retorno à Vercel. Não declarar independência da DigitalOcean antes dessas provas.

## Continuação após ativar Workers Paid — 08/12/2026

### Publicação e proteção do ambiente

- Removida a rota de domínio customizado do Wrangler (`routes: []`); nenhum
  registro DNS foi criado ou alterado. Somente `workers_dev: true`.
- Primeira versão com Sentry: `9bd17822-3fc0-4401-917b-fc3f5a2718c8`, inicialização 419 ms.
  Build OpenNext concluído e publicado; site remoto responde com `x-opennext: 1`
  e `X-Robots-Tag: noindex, nofollow`.
- Secrets ativos: `CRON_SECRET` novo e exclusivo desta homologação e
  `NEXT_PUBLIC_SENTRY_DSN` recuperado da exportação Vercel. O DSN também entrou no
  build para o SDK do navegador. Token OIDC Vercel não foi copiado.
- `CRONS_ATIVOS=false`, lista de triggers vazia, banco e e-mail ausentes,
  Turnstile de teste e 2ª via desligada continuam no ambiente público.
- Recuperados do servidor autorizado, sem alteração nele: chave/remetente do
  SendGrid e segredo compartilhado da 2ª via. Foram cadastrados como secrets
  `SENDGRID_API_KEY`, `SENDGRID_FROM`, `SEMOGAPP_SEGUNDA_VIA_SEGREDO` **somente na
  versão não ativada** `fcb34839-8e70-44eb-9be4-36e86453fe68`, tag
  `credenciais-pendentes`. O catálogo da versão ativa confirmou apenas os dois
  secrets seguros acima. **Não promover essa versão histórica no preview público.**
  A revisão identificou o risco de ela ser a versão mais recente: foi criada
  depois a `6231a4cf-e29b-465c-9408-a1c36c785523`, sem esses três secrets,
  antes de qualquer outro deploy. Credenciais reais não ficam na versão latest.
- URLs de versões desativadas: `preview_urls: false`; a API confirmou
  `enabled: true, previews_enabled: false`. A versão com credenciais tem
  `has_preview: false`. Isso evita uma URL alternativa com envio real habilitado.
  Conferir novamente os bindings ativos após qualquer deploy futuro.
- Uma service account Google do semogapp foi localizada, mas não cadastrada como
  `GOOGLE_SA_JSON`: identidade/delegação equivalente à usada pelo site não foi
  confirmada. Nenhuma chave foi emitida ou rotacionada.

### Evidência da rodada

- Biome: 346 arquivos; TypeScript e Server Actions: aprovados.
- Integração: 992 testes aprovados. Os cinco antes pulados também passaram com
  PostgreSQL 17 em contêiner exclusivo, escutando somente `127.0.0.1:55479`:
  concorrência real, um POST por confirmação, retry, limite e migração por papel.
  Não se trata de prova de Hyperdrive/Supabase remoto.
- E2e completo: **66/66 aprovados**, incluindo vídeo e 2ª via contra o app falso.
- Chrome instalado (`channel: chrome`, headless): home, Semog, Soluções,
  Garante, Contato, Proposta, Blog, Privacidade e landing Recife responderam 200;
  H1, canonical de produção, fontes e carregamento de imagens conferidos após
  rolagem. Nenhuma imagem quebrada ou overflow nas páginas verificadas; home
  também conferida em 390 px. Capturas inspecionadas fora do repositório.
- Formulário remoto chamou a Server Action e exibiu erro, reabilitando o envio,
  sem falso sucesso, banco de produção ou mensagem externa.
- Formulário Contato no **workerd local**, com binding Hyperdrive de desenvolvimento
  apontando só para Postgres Docker: gravou uma linha sintética, confirmada por
  SELECT em `cms.leads`, e exibiu “Recebemos sua mensagem!”. E-mail e destinatário
  foram restritos à identidade interna de Leandro (`lekocastro@gmail.com`);
  CRM/Marketing permaneceram desligados. Essa prova não substitui Hyperdrive real.
- Depois, o contêiner foi parado e o mesmo formulário foi reenviado somente à
  identidade interna: o workerd registrou falha na gravação, percorreu o e-mail
  de socorro e exibiu recebimento. Esse sucesso é o comportamento previsto para
  Contato quando o SendGrid aceita o registro durável alternativo; o preview
  público, sem SendGrid, continua exibindo erro. Nenhum banco remoto foi usado.
- SendGrid aceitou também uma mensagem técnica interna com HTTP 202,
  `x-message-id: og4JJtTcSMywkRYpBvx5mQ`. Aceite pelo provedor foi comprovado;
  chegada à caixa de entrada ainda requer conferência pelo destinatário.
- Sentry do navegador enviou envelopes com HTTP 200, inclusive após uma exceção
  controlada. O formulário remoto percorreu o caminho servidor que captura a
  ausência de Hyperdrive. Ainda faltam consulta do evento servidor no painel,
  vínculo de release e sourcemaps; não declarar Sentry integralmente homologado.
- Ambos os endpoints de cron remotos devolveram 401 sem segredo. No workerd,
  os dois disparos agendados manuais com a trava desligada responderam `ok`;
  com execução habilitada **apenas localmente**, as rotas sem configuração
  Google/CRM devolveram falha, propagada como HTTP 500 pelo agendador.
- Cache R2 e classe `DOQueueHandler` constam nos bindings da versão publicada.
  Isso comprova provisionamento, **não** recuperação de filas CRM/Ads em execução
  remota. Essa prova permanece obrigatória antes do corte.

### Credenciais e configurações ainda necessárias (pedido único ao Leandro)

Não enviar segredos pelo chat: fornecer por arquivo local protegido ou cofre.

| Item | Onde obter / limite conhecido |
| --- | --- |
| Credencial `cms_user` e origem direta Supabase; banco remoto isolado | Cofre de criação do papel customizado + Supabase → projeto → Connect. O painel não revela senha antiga de `cms_user`; não redefinir a senha usada pela Vercel. A URI de produção não deve apontar para a VPS. |
| `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` reais | Cloudflare → Turnstile → widget do domínio → Settings. No preview continuam as chaves oficiais de teste. |
| `SENTRY_AUTH_TOKEN` | Sentry → Settings → Developer Settings → Organization Tokens, organização Semog, upload de sourcemaps para `semogsite`. É credencial de build; não cadastrar no runtime/browser. |
| `RD_MARKETING_API_KEY` | RD Station Marketing → Integrações → chave da conta usada pela API de conversões. Ativar somente após conferir automações em `docs/rd-station.md`. |
| `GOOGLE_SA_JSON` do site e `GOOGLE_ADS_IMPERSONATED_EMAIL` | JSON original no cofre da service account; Google Cloud → IAM → Service Accounts → Keys não permite baixar chave antiga. Workspace Admin → Segurança → Controles de API → Delegação em todo o domínio confirma cliente/escopo; o e-mail é o usuário delegado, não o da service account. |
| `GOOGLE_ADS_LOGIN_CUSTOMER_ID`, `GOOGLE_ADS_CUSTOMER_ID` | Contas gerenciadora e anunciante no Google Ads, somente dígitos. |
| `GOOGLE_ADS_CONVERSION_ACTION_ID`, `GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID` | Google Ads → Metas → Conversões → ação “Proposta (servidor) - gclid”. WhatsApp foi retirado por decisão de Leandro em 11/12; sua variável deve permanecer ausente no Worker. Os IDs de marcos RD já foram recuperados da Vercel. |
| `NEXT_PUBLIC_GA_ID` | GA4 → Administrador → Fluxos de dados → fluxo web → ID de medição. Precisa entrar no build de produção. |
| `CONTACT_TO`, `SEMOGAPP_API_URL` | Destinatário interno e URL pública da API atualmente configurados na Vercel/cofre de implantação. Não são credenciais criptográficas, mas vieram mascarados. |

Não copiar KMS/OIDC, chaves Data API, Exact, Payload/S3 ou `DATABASE_URI_DIRECT`.
`LEAD_OUTCOME_SECRET` não é lido pelo código atual. `GOOGLE_ADS_DEVELOPER_TOKEN`
também não é lido pelo cron atual (usa Data Manager API com delegação).
Tokens/configuração OAuth do RD CRM continuam nas fachadas privadas do banco;
não precisam virar secrets duplicados no Worker. Host/caminho da credencial
Hyperdrive ficam no binding; senha de banco não deve ir ao bundle nem aos vars.

### Custo desta continuação

Nenhuma assinatura contratada. Workers Paid já foi ativado por Leandro;
preço-base oficial de **US$ 5/mês** e estimativa **US$ 5–10/mês** permanecem,
sem constituir teto. R2/cache, Durable Objects e transformações de imagem podem
gerar excedentes; a franquia é compartilhada com outros usos da conta. O binding
Images não autoriza contratar Images Paid: não foi contratado nesta tarefa.
Vercel continua ativa e cobrando conforme o plano existente. Retirar Vercel só
depois da estabilidade e da janela de retorno, nunca como parte desta homologação.

## Roteiro do corte — executar somente após aprovação explícita de Leandro

1. **Portão de liberação:** revisão independente concluída; credenciais completas;
   Hyperdrive direto ao Supabase com `cms_user`, cache de consultas desligado e
   TLS `verify-full`; catálogo conferido. Provar leitura, gravação e transação no
   ambiente remoto isolado, sem CRM/Ads/e-mail para clientes reais.
2. Provar retry/lease após interrupção além dos 30 s de `waitUntil`, conciliação e
   deduplicação CRM, fila Marketing e upload Ads contra fixtures. Conferir consumo,
   latência, imagens/OG, vídeo, redirects, formulários, consentimento/CSP e ambos
   os eventos Sentry com sourcemaps. Não habilitar fila/agendamento em paralelo
   com produção Vercel. Medir ISR/DOQueue em execução remota, além do binding.
3. Preparar configuração e build **de produção separados** do preview: chave
   Turnstile real, GA/RD/Sentry públicos, `SITE_ALLOW_INDEX=true` no build e no
   runtime, URL canonical `https://www.semog.com.br`, 2ª via conforme decisão de
   produto. `pnpm cf:build` é exclusivo de preview e força noindex/chave de teste.
   Não copiar a configuração atual às cegas. Manter secrets de build fora do Worker.
4. Antes de qualquer alteração: exportar registros DNS atuais (valor, TTL e proxy),
   domínios e deployment Vercel vigente, vars necessárias e configuração dos crons.
   Guardar cópia segura para retorno. Confirmar a Vercel apta a servir a versão
   anterior. Não desligar sua integração nem seu Deploy Hook nesta etapa.
5. Apresentar a evidência e obter **aprovação explícita para o corte de domínio**.
   Sem isso, parar antes de criar domínio customizado/rota ou mudar DNS.
6. Na janela aprovada: suspender crons na Vercel; aguardar execução em curso acabar;
   associar `www.semog.com.br` e o apex ao Worker conforme a configuração aprovada,
   preservando redirect apex → www e TLS. Ativar os triggers Workers uma única vez:
   `0 6 * * *`, `15 * * * *` (UTC), `CRONS_ATIVOS=true` e segredo exclusivo de produção.
   Conferir o catálogo dos triggers nas duas plataformas, não apenas o arquivo.
7. Conferir a resposta pública e assets realmente publicados, HTML/headers sem
   noindex global, robots/sitemap/canonical, formulário interno controlado,
   persistência, notificações, Ads/consentimento e logs de execução dos crons.
   O workflow desta PR publica Workers após CI; com a variável de corte false ele falha explicitamente, preservando a Vercel. Ligar a variável somente na janela aprovada após desligar o cron Vercel. O Deploy Hook legado deixa de ser chamado; mantê-lo apenas para retorno controlado.
8. **Retorno:** se houver erro em produção, primeiro executar `gh variable set CLOUDFLARE_PRODUCTION_ENABLED --body false --repo semog-tech/semogsite` e confirmar com `gh variable get`; depois desligar triggers Workers,
   restaurar DNS/rotas da cópia, confirmar Vercel servindo o deployment preservado
   e reativar somente seus crons. Não apagar leads nem zerar tentativas/conversões:
   reconciliar IDs e estados antes de qualquer reenvio. Investigar depois de voltar.
9. Acompanhar erros, leads, entregas, CPU, banco, cache e indexação durante a janela
   combinada com Leandro. Não cancelar nem apagar Vercel durante a janela de retorno.

Situação atual: homologação acessível, configuração pública isolada; **não pronto
para merge/corte** enquanto os portões acima permanecerem abertos.

## Revisão independente e correções — rodada final

Claude Opus com esforço médio revisou a implementação completa, rodou Biome,
TypeScript, Server Actions e os 992 testes sem banco, inspecionou catálogo
Cloudflare e navegou em Chrome instalado (1366/390 px, home/proposta/blog/artigo).
Confirmou que o ambiente isolado pode permanecer publicado, com merge/corte
bloqueados pelas pendências reais. Os achados motivaram estas correções:

- Latest voltou a ser segura antes dos demais comandos; o deploy corrigido usou
  ainda uma lista explícita de exclusão dos três secrets reais. Versão ativa
  **`a83fc2ff-0436-4f5e-a9b5-9c6fbcd12557`**, com somente `CRON_SECRET` e DSN,
  sem URL de versão. Inicialização observada 828 ms (abaixo de 1 s; não é teste
  de carga nem garantia de latência). Os IDs anteriores acima são históricos.
- `assets.html_handling: none` mantém o HTML da campanha no endereço original:
  `/email/black-friday-2026.html` responde 200 sem redirecionar e com noindex;
  a variante sem extensão responde 404, como na Vercel.
- `_headers` agora aplica `nosniff`, HSTS, Referrer-Policy e Permissions-Policy
  aos assets, e noindex por **hostname de homologação**, sem bloquear os assets
  futuros do domínio principal. Vídeo e SVG publicados confirmaram os headers;
  logo com `%402x` confirmou cache de um dia. O HTML da campanha preserva sua
  regra permanente de noindex também em produção.
- Sentry usa `SENTRY_ENVIRONMENT` no Worker/servidor e
  `NEXT_PUBLIC_SENTRY_ENVIRONMENT` no navegador. O `cf:build` fixa `preview`;
  um novo erro controlado no Chrome confirmou `environment: preview` no envelope.
  No corte, configurar ambos como `production`. Isso não substitui sourcemaps
  nem a conferência do evento servidor no painel.
- Build normal **`pnpm build` com DSN real e modo Cloudflare desligado** passou.
  `pnpm start` subiu em Node 24, e home/proposta responderam 200; servidor parado
  depois. Upload de sourcemaps permanece pendente do token de build.
- Novo build OpenNext, Biome, tsc, Server Actions e Vitest completo passaram após
  as correções. A suíte e2e completa anterior (66/66) permanece válida: as
  correções alteram headers/configuração/ambiente Sentry, sem layout ou formulário.
- Comparação móvel adicional identificou overflow de 16 px no painel lateral da
  Proposta **tanto na Vercel atual como no Worker** (390 px, após 2 s). É defeito
  preexistente; a home e o blog não apresentaram overflow. Não confundir a
  medição anterior em desktop com garantia de ausência em todo viewport.

O bloco adicional em `AGENTS.md` foi gerado pelo próprio Next 16.4.5 durante
`next dev`, conforme `node_modules/next/dist/server/lib/generate-agent-files.js`;
foi preservado junto da atualização de Next, sem alterar as regras pessoais.

Conferência independente das correções: **aprovadas para homologação isolada**.
O revisor confirmou no catálogo que ativa e latest são a mesma `a83fc2ff`,
somente os dois secrets seguros, sem Hyperdrive ou integrações ativas; repetiu
Biome/tsc e 16 testes Cloudflare/Sentry, além de conferir os headers publicados.
Autorizou push mantendo a PR em rascunho. Antes do corte, conferir também:

- `/email/semog-logo-claro@2x.png` literal recebe 307 para `%402x` no Worker
  (a Vercel serve 200 direto). O arquivo final responde 200/cache de um dia;
  verificar consumidores de e-mail que usem a grafia literal antes de liberar.
- Definir os dois ambientes Sentry com texto não vazio no build/config de
  produção; o fallback `??` só cobre ausência, não string vazia. Evidência de
  `preview` é o envelope enviado, não inspeção do painel.

Merge e corte **não aprovados**: credenciais, Hyperdrive/transações/filas remotas,
Sentry servidor/painel/sourcemaps, configuração de produção e ensaio de retorno
continuam pendentes. A PR deve permanecer em rascunho até fechar esses portões.

Recursos locais encerrados: servidores Node/workerd, instâncias Chrome abertas
para os testes e PostgreSQL Docker exclusivo, incluindo seu volume anônimo
(vínculo conferido nos eventos Docker antes da remoção). O Worker público e seu
bucket de homologação permanecem de propósito. Nenhuma infraestrutura de produção
foi desligada, nenhum DNS foi alterado e nenhuma assinatura adicional foi criada.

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


## Preparação do corte — 11/12/2026

### Estado vigente

A PR #37 removeu a integração RD pelo servidor (Marketing, criação/reconciliação e
retry de CRM), preservando o loader e a captura nativa no navegador e os dados
históricos usados por Ads. Só permanece o cron Ads `0 6 * * *` UTC; não reativar
`15 * * * *`. Nenhum lead real ou e-mail a cliente foi criado nos ensaios.

As credenciais foram provisionadas no Worker `semogsite`, ainda sem domínio,
workers.dev ou cron. O Hyperdrive `c4e48034ee614c47bfdd23201b9a166e` conecta
`cms_user` diretamente ao Supabase, TLS `verify-full` com CA e cache desligado.
A senha de `cms_user` foi rotacionada com retorno ensaiado; a Vercel foi promovida
com a mesma senha. O deploy coerente para retorno é
`dpl_2dFrGfGfT4VMpG2PDvpqpaophTzy (commit 1b27afc, já com a #37)`. Não promover um deploy antigo que contenha a
senha anterior. Os segredos ficam no cofre/Keychain e nos bindings, fora do Git.

Foram confirmados no serviço remoto: transação mantendo a conexão/TLS e rollback
sem tabela residual; falhas e recuperação de filas em schema sintético, inclusive
interrupção após resposta, espera e concorrência sem duplicação; Google OAuth
delegado e leitura de Ads sem subir conversão. Worker e schema de teste removidos.
A prova de fila documenta o comportamento anterior à retirada RD; não autoriza
reativar esse envio. SendGrid foi conferido por leitura do remetente verificado.

Sentry servidor publicou evento `be02ed72ccc74f25bfddb35453a0b257`, ambiente
`preview`, sem erros de processamento e com frames TypeScript de `submit-form.ts`
e `db.ts`. O patch OpenNext preserva mapas do servidor; o script injeta/publica
mapas do bundle exato e o deploy usa `--no-bundle`. Ambiente vazio recebe fallback.
A captura automática no error boundary de segmento publicou o evento
`d2120058edec46068a8c68fff07caee3`, release `semogsite-cloudflare-ae4f6b9`,
ambiente preview, sem erros de processamento e frames originais de Turnstile.tsx.
A falha foi induzida apenas no Chrome de teste, substituindo localmente o script
Turnstile; não houve alteração pública do formulário.

### Publicação e travas

`pnpm cf:build` e `pnpm cf:deploy` são exclusivos de preview. A construção força
noindex, Turnstile de teste, integrações públicas vazias e 2ª via desligada.
`pnpm cf:build:production` exige configuração real, token Sentry e Hyperdrive;
`pnpm cf:deploy:production --stage` publica sem domínio/cron e `--activate` habilita
os domínios e apenas Ads; `--update` atualiza uma produção já ativa sem declarar domínios ou alterar DNS. Um marcador impede usar o artefato de outro ambiente.
O workflow usa `--update` (nunca `--activate`), deixa de chamar o Deploy Hook Vercel e publica Cloudflare somente após
CI de push na main, com a variável `CLOUDFLARE_PRODUCTION_ENABLED=true`.
Ela está **false** até a conclusão do corte. Custo estimado: um job Ubuntu de
4–6 minutos por publicação; nenhum job novo de PR.

O logo de e-mail é servido internamente com `%40`, incluindo o caminho literal
`@2x`, preservando 200 e cache sem ciclo de redirects. O entrypoint redireciona
requisições dinâmicas do apex para www; antes do corte conferir também assets que
podem ser atendidos diretamente pelo binding, e aplicar regra de redirect na zona
se necessário. Certificado universal ativo cobre apex e www.

### Retorno e portões restantes

Snapshots, provas e script privado `rollback-dns.py` estão em
`~/.local/share/semogsite-cloudflare/2026-12-11/` (diretório 700/arquivos 600).
`--rehearse` reaplicou os registros originais sem alterar o destino e confirmou o
catálogo. `--execute` primeiro desliga e confirma `CLOUDFLARE_PRODUCTION_ENABLED`, desliga cron Worker, remove somente os custom domains do
semogsite e repõe DNS original; depois conferir Vercel e reconciliar seu cron Ads.
O ensaio de DNS não equivale a um retorno real depois do corte.

Build definitivo de produção após incorporar #37 passou, incluindo upload dos
mapas do bundle exato; não foi publicado em produção. A tentativa de usar
`cf:deploy` com esse artefato foi recusada antes de qualquer chamada externa.
Restam: revisão independente de #35, CI verde, desativação do deploy/cron Vercel antes do
merge e ensaio do domínio/redirect. Só então ativar Worker e verificar home,
proposta, erro seguro do formulário, sitemap, robots, imagens, Sentry e cron.
Se falhar, retornar primeiro. Manter projeto Vercel existente por pelo menos 48 h
estáveis, com contagem iniciada no corte real; nenhuma exclusão foi feita.

Rodada final na árvore incorporada (#37): Biome (357 arquivos), TypeScript,
Server Actions (240 arquivos), 986 testes aprovados/5 de banco pulados, build
OpenNext preview e 66 e2e aprovados. Preview `93f147f4-cd2f-4433-afe0-87e27dae8745`: home, proposta, sitemap, robots
e dois caminhos do logo responderam 200/noindex; formulário no Chrome mostrou
erro seguro e reabilitou envio sem gravar/enviar. Produção Vercel: os mesmos
endpoints responderam 200, sem noindex global. A tentativa de execução pesada na 4090 retornou 75 (sem
resultado), portanto estes comandos rodaram sequencialmente no Mac.


## Correções dos oito bloqueadores — 11/12/2026

O corte foi autorizado na tarefa desta rodada, condicionado à CI e revisão independente das correções. O roteiro histórico acima cede a esta seção e à preparação de 11/12.

- Retorno confirmado pela API Vercel: `dpl_2dFrGfGfT4VMpG2PDvpqpaophTzy`, commit `1b27afc8bfebb22de18486cba36977df27716955`, estado READY. O catálogo tem somente `/api/cron/upload-ads-conversions` (`0 6 * * *`); o deploy anterior não deve ser promovido. Snapshot vigente: `vercel-before-final-cutover.json` e `vercel-rollback-current.json`, na pasta privada indicada acima.
- O retorno começa desligando a variável do repositório `CLOUDFLARE_PRODUCTION_ENABLED`, com confirmação por leitura. `rollback-dns.py --execute` faz isso e cancela/aguarda os jobs de deploy em curso antes de desligar triggers/remover domínios e restaurar DNS. Jobs iniciados antes da mudança poderiam conservar o snapshot antigo da variável. O script `cf:deploy:production --activate` consulta essa variável e aborta antes de qualquer publicação/DNS quando ela não está true. O workflow também falha explicitamente, em vez de pular silenciosamente a publicação. Ele chama somente `--update`, que exige a variável, confere os dois domínios no catálogo e não declara rotas: mesmo um merge após retorno não pode refazer DNS. O `GITHUB_TOKEN` não foi usado para ler variáveis por API (essa permissão não é garantida); a consulta remota por `gh` fica restrita ao corte manual.
- **WhatsApp Ads retirado intencionalmente:** Leandro confirmou em 11/12 que a conversão foi removida. Não provisionar `GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID`; o lote permanece opcional e pulado sem erro, preservando leads e marcos RD. A Vercel omitiu o valor sensível e a busca de logs do cron nos últimos três dias retornou zero registros; nenhuma conclusão sobre sucesso do lote foi inferida desse resultado. Não foi criada conversão de teste nem chave nova.
- Secrets GitHub `CLOUDFLARE_API_TOKEN` e `SENTRY_AUTH_TOKEN` movidos do escopo do repositório para o ambiente `Production`, restrito à branch `main`. Job declara `environment: Production`; catálogo de secrets/política conferido após a mudança.
- Criada Redirect Rule de zona `semogsite_apex_www`, fase `http_request_dynamic_redirect`, status 308, filtro `http.host eq "semog.com.br"`, destino `concat("https://www.semog.com.br", http.request.uri.path)` e `preserve_query_string: true`. Ela cobre assets antes do binding; DNS original sem proxy não é afetado. Snapshot anterior e regra confirmada ficam em `redirect-ruleset-before.json`/`redirect-ruleset-after.json`.

### Cron Vercel: desligar no corte e reativar no retorno

O cron usa a URL própria do deployment; trocar DNS não o desliga. A API usada pelo provider oficial Vercel é `PATCH https://api.vercel.com/v1/projects/prj_KsPXcOGukh5uUJsj420LOLjKknLl/crons?teamId=team_eRn2vDVYRmbltL9ALnE3JdxR`, corpo `{"enabled":false}`. Ler depois `GET /v9/projects/prj_KsPXcOGukh5uUJsj420LOLjKknLl?teamId=team_eRn2vDVYRmbltL9ALnE3JdxR` e exigir `crons.disabledAt` preenchido, além de somente Ads na lista. Alternativa de painel: projeto semogsite → Settings → Cron Jobs → Disable.

Na pasta privada, `python3 operate.py cron-off` faz a alteração e a conferência, salvando `vercel-cron-disabled.json`. Só após confirmar essa prova, ligar a variável Cloudflare e ativar os domínios/cron Workers. No retorno: desligar a variável, executar `rollback-dns.py --execute`, confirmar Vercel no ar no deployment preservado e depois `python3 operate.py cron-on`; o script exige `crons.disabledAt=null` e somente o cron Ads, salvando `vercel-cron-enabled.json`. Não disparar cron manual de produção: ele pode subir conversões reais.

Referências: [cron no provider oficial Vercel](https://github.com/vercel/terraform-provider-vercel/blob/main/client/project_crons.go), [Redirect Rules e query](https://developers.cloudflare.com/rules/url-forwarding/single-redirects/settings/).

### Ensaio remoto do artefato e do retorno

Artefato de produção `d707c27e-19ed-4caa-bce8-cf4778fe4da0` publicado no Worker sem crons, depois exposto temporariamente por `cf-ensaio.semog.com.br`. O domínio estava ausente; foi criado um CNAME sentinela sem proxy para `cname.vercel-dns.com`, seu estado foi copiado, e ele foi substituído pelo custom domain do Worker. Home, proposta, blog, Experience, robots, sitemap, vídeo e logo literal `@2x` responderam 200; canonical manteve www e não havia noindex global. Fontes/chunks e imagens Supabase foram conferidos no Chrome após recarregar e rolar. Na primeira navegação logo após criar o domínio, dois assets tiveram 503 transitório; na repetição responderam 200 e a hidratação funcionou. Não declarar teste de carga nem estabilidade de produção a partir disso.

O formulário Contato foi preenchido no Chrome com identidade interna e token explicitamente inválido injetado somente na aba de teste. A Server Action devolveu `ok:false`, mensagem “Verificação anti-spam falhou.”; a interface mostrou a mensagem e reabilitou o botão. Essa guarda ocorre antes de banco/e-mail; não houve lead, mensagem externa nem conversão de teste. O catálogo Hyperdrive foi reconferido: origem direta Supabase, port 5432, cache desligado; a transação/TLS reais já comprovados na preparação continuam sendo a prova de SQL, não apenas o GET 200 de Experience.

No retorno do ensaio, a API removeu o custom domain (DELETE responde 204 sem JSON). Esse detalhe revelou e corrigiu também o parser do script privado de retorno. O CNAME sentinela foi restaurado com tipo, destino, TTL e proxy idênticos e confirmado por leitura; depois o registro descartável foi removido, devolvendo o hostname ao estado inicial ausente. Provas: `rehearsal-domain-before.json`, `rehearsal-dns-sentinel.json`, `rehearsal-domain-active.json`, `rehearsal-return-proof.json`. `rollback-dns.py --rehearse` também reconfirmou apex/www originais na Vercel.

Portões locais: Biome, TypeScript, Server Actions, suíte de integração (988 aprovados e 5 de banco pulados na rodada, com testes focados repetidos após o ajuste final) e build Next passaram; build OpenNext de produção e upload dos mapas passaram. A 4090 já havia retornado 75 nesta frente, portanto pesados rodaram em sequência no Mac. Nenhum servidor local foi mantido. O Worker sem domínio/cron fica publicado para o corte após CI e revisão; a produção pública e seu cron continuam na Vercel. **Corte real e contagem de 48 h ainda não iniciados.**


## Corte de produção — 11/12/2026

A PR #35 foi mergeada por squash às **15:38:22 BRT**, commit
`aac902e8df0293ad946ba8d6545e29cb7ead1053`. A CI da main
([48849493497](https://github.com/semog-tech/semogsite/actions/runs/48849493497))
passou. O deploy pós-merge
([48849793198](https://github.com/semog-tech/semogsite/actions/runs/48849793198))
falhou na guarda com `CLOUDFLARE_PRODUCTION_ENABLED=false`, antes de publicar;
esse vermelho foi o comportamento esperado.

O corte definitivo terminou às **15:49:14.919968 BRT**. O Worker `semogsite`,
versão `470799e9-f3b7-4383-811a-0d83326c0ff7`, atende apex e www; a variável
do repositório está `true`, `CRONS_ATIVOS=true` e o catálogo contém somente
`0 6 * * *` UTC (03:00 BRT). O cron da Vercel foi desligado antes do corte:
`crons.disabledAt=1797014903854`, deployment de retorno preservado
`dpl_2dFrGfGfT4VMpG2PDvpqpaophTzy`. Nenhum cron foi disparado manualmente.

### Ocorrências e retorno ensaiado no corte

A primeira ativação foi recusada pelo erro Cloudflare 100117: registros A/CNAME
externamente gerenciados impediam os custom domains. O rollback desligou a guarda,
retirou triggers/domínios e restaurou os registros originais; Vercel 200 e seu cron
foram reconfirmados. Na nova tentativa, cada registro web foi salvo e comparado ao
snapshot antes da remoção; o custom domain correspondente foi associado imediatamente,
seguido de `--activate`. Para repetir um corte após retorno, fazer essa troca
explícita dos dois registros: `--activate` sozinho não substitui o DNS externo.

Houve outro retorno preventivo depois da checagem inicial do formulário. A
reprodução isolada em `cf-ensaio.semog.com.br` demonstrou falha da assertiva
sobre a decodificação da resposta RSC no Playwright: o servidor devolvia
`ok:false`, a interface mostrava “Verificação anti-spam falhou.” e o botão
era reabilitado. A checagem passou ao conferir o campo booleano da resposta e o
texto efetivamente renderizado. Não houve correção no código do formulário.
O domínio de ensaio e seu registro descartável foram removidos e conferidos
antes do corte definitivo. A janela de estabilidade foi reiniciada.

### Conferência pública e observação

Home, Proposta, Blog e Experience responderam 200 no Chrome, com
`server: cloudflare`, canonical em www, fontes reais e nenhuma imagem quebrada
ou exceção de página após rolagem. Sitemap e robots responderam 200, sem noindex
global; robots contém `Allow: /`. Os **54 redirects** do conteúdo passaram.
Apex redirecionou com **308**, inclusive logo e chunk JS de `/_next/static`,
preservando caminho e query. TLS dos dois domínios foi validado com verificação
de certificado e hostname.

O formulário Contato foi enviado exclusivamente com identidade interna e token
Turnstile deliberadamente inválido: `ok:false`, mensagem anti-spam visível e
botão reabilitado. A guarda precede banco/e-mail; não foi criado lead de teste,
enviado e-mail ou enviada conversão de teste. Não houve aceite de marketing na
aba de verificação.

Monitoração concluída de **15:49:14 a 16:49:21 BRT**: 67 amostras,
**469 verificações HTTP** aprovadas, 15 consultas ao Sentry sem eventos novos
de produção e nenhuma exceção nos logs do Worker. Os agregados do Worker
registraram zero erros; o Hyperdrive registrou **21 consultas completas**,
sem evento de erro. Não houve erro de acesso às APIs de observabilidade.
Catálogos reconferidos após a hora: dois domínios, somente o cron Ads,
Hyperdrive verify-full/cache desligado e variável de publicação true.
A captura de logs e todos os Chromes iniciados para os testes foram encerrados;
nenhum servidor local ficou rodando. Worker e Vercel de retorno ficam de propósito.
As provas privadas ficam em
`~/.local/share/semogsite-cloudflare/2026-12-11/cutover-*`: horários,
catálogos, respostas públicas, screenshots, redirects, Sentry, agregados
Worker/Hyperdrive e logs do Worker. Segredos não entram nesta documentação.

**Não apagar o projeto Vercel semogsite antes de 13/12/2026 às 15:49:15 BRT**,
e somente depois de completar pelo menos 48 horas estáveis. Até lá, preservar
o deployment de retorno acima, com o cron Vercel desligado. A exclusão não foi
executada nesta tarefa.
