-- Run after the existing beta/access setup. Studio is now free; account ownership,
-- private-beta membership, quotas and existing purchase records stay enforced.
create or replace function public.pp_has_feature(owner uuid,wanted text)
returns boolean language sql stable security definer set search_path='' as $$
 select public.pp_beta_assert();
 select (owner is not null and wanted='studio') or exists(
  select 1 from public.pp_grants g where g.user_id=owner and g.active
   and (g.expires_at is null or g.expires_at>now())
   and (g.feature='premium' or g.feature=wanted
    or (wanted='studio' and g.feature='studio_unlock')
    or (g.feature='studio' and wanted in('studio','pack_celestial','pack_gothic','pack_dragon')))
 );
$$;
