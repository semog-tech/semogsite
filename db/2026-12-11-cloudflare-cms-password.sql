-- Rotação autorizada em 11/12/2026. Não altera postgres, grants ou ownership.
-- Antes: guardar verifier anterior no Keychain e staging Vercel READY com a
-- nova DATABASE_URI. Depois: provar login direto E legado, só então promover
-- e validar site/consulta real (o pooler pode levar segundos para atualizar).
-- O executor injeta semogsite.cms_password na mesma sessão, somente em memória.
-- Inverso preparado em 2026-12-11-cloudflare-cms-password.down.sql.
begin;
do $$
declare senha text := current_setting('semogsite.cms_password', true);
begin
  if current_user <> 'postgres' then
    raise exception 'Rode como postgres (conectado: %)', current_user;
  end if;
  if senha is null or length(senha) < 40 then
    raise exception 'Senha forte deve ser fornecida pelo executor seguro';
  end if;
  execute format('alter role cms_user password %L', senha);
end $$;
commit;
