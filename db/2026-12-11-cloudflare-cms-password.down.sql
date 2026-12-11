-- Retorno da rotação: o executor injeta o verifier anterior do Keychain em
-- semogsite.cms_previous_verifier, na mesma sessão, sem gravá-lo em arquivo.
-- Promova também o deployment Vercel preservado ANTES de liberar tráfego.
begin;
do $$
declare verifier text := current_setting('semogsite.cms_previous_verifier', true);
begin
  if current_user <> 'postgres' then
    raise exception 'Rode como postgres (conectado: %)', current_user;
  end if;
  if verifier is null or verifier not like 'SCRAM-SHA-256$%' then
    raise exception 'Verifier anterior deve ser fornecido pelo executor seguro';
  end if;
  execute format('alter role cms_user password %L', verifier);
end $$;
commit;
