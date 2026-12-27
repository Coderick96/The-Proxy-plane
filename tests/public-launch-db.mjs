import {PGlite} from '@electric-sql/pglite';import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const db=new PGlite();const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),owner=id(1),newUser=id(2),other=id(3);
try{
 await db.exec("create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create schema storage;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);create function auth.uid()returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,storage,public to anon,authenticated,service_role;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text,metadata jsonb);alter table storage.objects enable row level security;create function storage.foldername(text)returns text[] language sql immutable as $$select string_to_array($1,'/')$$;grant select,insert,update,delete on storage.objects to anon,authenticated;");
 for(const file of ['schema','community','premium','evolution','credits','beta','free-product'])await db.exec(await readFile(new URL('../supabase/'+file+'.sql',import.meta.url),'utf8'));
 for(const [uid,email] of [[owner,'owner@example.test'],[newUser,'new@example.test'],[other,'other@example.test']])await db.query('insert into auth.users values($1,$2,now())',[uid,email]);
 const as=async(role,user='')=>db.exec("reset role;select set_config('request.jwt.claim.sub','"+user+"',false);set role "+role);
 await as('service_role');await db.query('select public.pp_beta_configure($1)',[owner]);
 await as('authenticated',newUser);assert.equal((await db.query('select public.pp_beta_allowed() allowed')).rows[0].allowed,false);
 await as('service_role');await db.exec(await readFile(new URL('../supabase/public-launch.sql',import.meta.url),'utf8'));
 await as('authenticated',newUser);assert.equal((await db.query('select public.pp_beta_allowed() allowed')).rows[0].allowed,true);
 const card=id(20);await db.query("insert into public.proxy_kingdom_projects(id,user_id,title,project_json)values($1,$2,'Private launch card',$3)",[card,newUser,JSON.stringify({id:card,name:'Private launch card',back:{mode:'none'}})]);
 assert.equal((await db.query('select count(*)::int n from public.proxy_kingdom_projects')).rows[0].n,1);assert.equal((await db.query('select public.pp_my_access() value')).rows[0].value.studio,true);
 await as('anon');assert.equal((await db.query('select public.pp_beta_allowed() allowed')).rows[0].allowed,true);try{assert.equal((await db.query('select count(*)::int n from public.proxy_kingdom_projects')).rows[0].n,0);}catch(error){assert.equal(error.code,'42501');}await db.query('select * from public.pk_gallery()');
 await as('authenticated',other);assert.equal((await db.query('select count(*)::int n from public.proxy_kingdom_projects')).rows[0].n,0);assert.equal((await db.query("update public.proxy_kingdom_projects set title='stolen' where id=$1 returning id",[card])).rows.length,0);
 assert.equal((await db.query("select has_function_privilege('anon','public.pp_apply_purchase(uuid,text,text)','execute') allowed")).rows[0].allowed,false);
 console.log('PASS public admission: new accounts need no seat; anonymous/other-owner private cards stay inaccessible; free Studio and purchase privilege boundaries retained.');
}finally{await db.close();}
