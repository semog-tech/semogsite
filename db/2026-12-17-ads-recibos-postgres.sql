-- Antes do deploy. A descida preserva o histórico e revoga o acesso do cron.
begin;
do $$ begin
  if current_user <> 'postgres' then raise exception 'Rode como postgres'; end if;
end $$;
create table if not exists cms.ads_recibos (
  transacao text primary key,
  assinatura text not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  estado text not null check (estado in ('enviando','incerto','recusado','processando','confirmado','duplicado','erro')),
  request_id text unique,
  motivo text,
  check (estado not in ('processando','confirmado','duplicado','erro') or request_id is not null)
);
create table if not exists cms.ads_execucoes (
  id uuid primary key default gen_random_uuid(),
  registrado_em timestamptz not null default now(),
  resultado jsonb not null
);
revoke all on cms.ads_recibos, cms.ads_execucoes from public, anon, authenticated, service_role, cms_user;
grant select, insert, update (estado, atualizado_em, request_id, motivo) on cms.ads_recibos to cms_user;
grant insert on cms.ads_execucoes to cms_user;
commit;
