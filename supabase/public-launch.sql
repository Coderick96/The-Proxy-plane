-- Open admission only. Ownership RLS, storage policies and existing data remain intact.
begin;
do $$
begin
 if not exists(select 1 from public.pp_beta_config where singleton) then
  raise exception 'Existing Proxy Plane access configuration is required.';
 end if;
end;
$$;
update public.pp_beta_config set enabled=false where singleton;
commit;
