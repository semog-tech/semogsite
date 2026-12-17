# Conversões de qualidade do RD CRM no Google Ads

Decisão do Leandro em 25/11/2026: além do pedido de proposta, o Google Ads passa a receber
quais leads do site andaram no funil do RD CRM, para o Smart Bidding otimizar por quem vira
negócio. O cron `upload-ads-conversions` sobe duas ações novas para leads que vieram de anúncio
(com `gclid`, `gbraid` ou `wbraid`):

| Ação no Google Ads      | Variável de ambiente (id da ação)             | Quando o lead conta                                                                 |
| ----------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| `RD - Proposta enviada` | `GOOGLE_ADS_RD_PROPOSTA_CONVERSION_ACTION_ID` | a negociação chegou a "Visita realizada" ou depois (Negociação, Vendidos), ou foi ganha |
| `RD - Ganho`            | `GOOGLE_ADS_RD_GANHO_CONVERSION_ACTION_ID`    | a negociação chegou a "Vendidos" ou foi ganha                                       |

Perdido não vira conversão, mas não desfaz um marco já alcançado. Negociação perdida numa
etapa a partir de "Visita realizada" conta como proposta enviada (decisão: a proposta existiu),
com a data da primeira observação naquela etapa. As etapas são do Funil Padrão, onde o site cria
as negociações. O ganho também conta como proposta enviada: uma negociação ganha sem ter
passado pelas etapas teve proposta.

As etapas são reconhecidas pelo id do RD, fixado na função do semogapp
`commercial.crm_rdstation_marcos_obter()` (`db/2026-11-25-crm-rdstation-marcos.sql`): Visita
realizada é `6abd62c1c2a30800240fb2b7` e Vendidos é `6ac7a5e6a3aab600243102d4`. Etapa nova
depois de Visita realizada conta sozinha, pela posição no funil. Mas se "Visita realizada" for
apagada e recriada no RD, o id muda e a proposta enviada para de contar **sem erro nenhum** (o
ganho continua, pelo status won). Nesse caso, troque o id na função por uma migração nova no
semogapp (`create or replace` com o id novo, conferido em `commercial.crm_stages`).

## De onde vem a data

A API do RD não informa quando uma negociação mudou de etapa. O semogapp recebe os webhooks do
RD e grava cada observação, com a data do evento, em `commercial.crm_deal_observations`. A
função `commercial.crm_rdstation_marcos_obter()` (semogapp,
`db/2026-11-25-crm-rdstation-marcos.sql`) devolve, por lead do site, a primeira data de cada
marco, sem dado pessoal. O site lê pela fachada `cms.crm_rdstation_marcos_obter()`, de dono
`postgres` e `EXECUTE` só para `cms_user`.

Negociação que já estava adiantada quando a captura começou (21/10/2026) tem como data a da
primeira observação, não a da mudança real. Leads RD do site existem desde 05/11/2026, então
isso não os alcança.

## Recibos do cron Ads

No Worker, `0 */6 * * *` UTC roda às 03h, 09h, 15h e 21h de Fortaleza.
O horário anterior também é reconhecido durante a troca do trigger. A Vercel
continua desligada. Antes de reativar um deployment antigo, suspenda o Worker e
reconcilie recibos pendentes. Código antigo desconhece a reserva de envio.

A proposta entra por até 72 horas da criação. O WhatsApp continua desativado
desde 11/12 e aparece como pulado quando a variável está ausente. Não reativar.
Marcos usam 90 dias desde a criação do lead, excluindo datas anteriores a ela
ou mais de 90 dias depois dela. Esses cortes são locais. A janela do Ads conta
do clique, cuja data o site não tem. Um recibo existente em processamento
continua selecionável depois do corte, sem abrir a entrada para novos eventos antigos.

Cada POST contém um único evento de 100 centavos de real, com o horário original
em UTC, consentimento da captura e identificador de clique no campo correspondente.
[Data Manager v1](https://developers.google.com/data-manager/api/devguides/events/google-ads/offline/send-events)
deduplica por ação e transactionId. Repetições podem ser tratadas como ajustes.
Preserve exatamente o corpo, inclusive destino, valor e identificador
(`lead-`, `wa-`, `rd-proposta-` ou `rd-ganho-` seguido do id).

1. Consulte `cms.ads_execucoes` por `registrado_em desc`. O resumo contém
   contagem e motivos por categoria. HTTP 502 indica falha de pelo menos um lote.
   Um lote processando normalmente pode ter ok=true. Falha antes do resumo
   aparece no agendador. Nunca deduza atribuição a partir de HTTP ou da flag.
2. Em `cms.ads_recibos`, a chave transacao reserva o envio antes da rede.
   A assinatura SHA-256 impede trocar o conteúdo no retry. Apenas recusas HTTP
   explícitas com erro estruturado liberam novo POST na janela de entrada.
   Em enviando interrompido ou incerto, investigar manualmente. Não apagar
   a reserva nem inventar outro identificador. Em erro, conferir motivo e
   diagnóstico do Google. Após o corte, auditar também estados antigos na tabela.
3. Com request_id, o cron consulta
   [requestStatus.retrieve](https://developers.google.com/data-manager/api/reference/rest/v1/requestStatus/retrieve)
   na próxima rodada. PROCESSING além de 24 horas gera alerta. Exigir SUCCESS
   da conta e ação esperadas para o único evento, ou FAILED exclusivamente por
   DUPLICATE_TRANSACTION_ID. Duplicata de clique, resposta parcial ou incompleta
   não confirmam. Só então atualizar uploaded_to_ads ou inserir em
   cms.ads_conversoes_rd. Se a marcação falhar, a próxima rodada usa o estado
   terminal já gravado. Registros anteriores à migração têm apenas o aceite
   HTTP legado. Sucesso de processamento não garante atribuição.

## Ligar

1. Criar as duas ações no Google Ads (importação de cliques offline), com os nomes da tabela
   acima e janela de conversão por clique de 90 dias. É feito à parte, na máquina com as
   credenciais do Ads.
2. Pôr os ids das ações nas duas variáveis, no Worker de produção, e publicar de novo.

Sem as variáveis, o cron pula cada marco, registra no log
(`GOOGLE_ADS_RD_... não configurada; "RD - ..." não sobe`) e devolve `skipped` em `rd` na
resposta. Nada fica marcado como enviado, então os marcos sobem quando a ação for ligada, desde
que ainda estejam dentro dos 90 dias. Com só uma das variáveis, só aquele marco sobe.

## Banco

Ordem de aplicação, as duas como `postgres`:

1. semogapp: `db/2026-11-25-crm-rdstation-marcos.sql` (função em `commercial`).
2. site: `db/2026-11-25-ads-conversoes-rd-postgres.sql` (tabela `cms.ads_conversoes_rd` e
   fachada). Exige o passo 1: o corpo da fachada é validado na criação.

As duas foram aplicadas em produção em 25/11/2026 e conferidas no catálogo. Descida na ordem
inversa, depois de reverter o código ou esvaziar as variáveis; o `.down` do site apaga o
registro dos envios, então guarde uma cópia antes (o comando está no arquivo).

Uma falha ao ler os marcos (fachada ausente, banco fora) fica só neste lote: os leads e o
WhatsApp sobem e são marcados normalmente, e a resposta traz o erro em `rd`.
