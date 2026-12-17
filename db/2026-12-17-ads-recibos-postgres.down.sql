-- Reverter o código primeiro. Preservar recibos e execuções para reconciliação.
begin;
do $$ begin
  if current_user <> 'postgres' then raise exception 'Rode como postgres'; end if;
end $$;
revoke all on cms.ads_recibos, cms.ads_execucoes from cms_user;
commit;
