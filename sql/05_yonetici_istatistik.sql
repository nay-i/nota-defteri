-- Nota Defteri · Aşama 5: kullanım istatistikleri ve Yönetici sekmesi
-- Supabase > SQL Editor'a yapıştırıp "Run" deyin. Tekrar çalıştırmak zararsızdır.
-- 03 numaralı dosya çalıştırılmadıysa sınıf/ödev sayıları boş görünür, diğer sayılar çalışır.

-- ---------- yöneticiler ----------
create table if not exists public.yoneticiler(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.yoneticiler enable row level security;   -- politika yok: uygulama bu tabloyu doğrudan okuyamaz
revoke all on public.yoneticiler from anon, authenticated;

create or replace function public.yonetici_mi() returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.yoneticiler where user_id=auth.uid()) $$;

-- ---------- olay günlüğü (yalnız ekleme serbest, okuma yok) ----------
create table if not exists public.olaylar(
  id bigint generated always as identity primary key,
  t timestamptz not null default now(),
  kullanici uuid default auth.uid(),
  cihaz text check (char_length(cihaz)<=40),
  tur text not null check (tur in ('ziyaret','sekme','kilit','islem')),
  ad text check (char_length(ad)<=60),
  surum text check (char_length(surum)<=30));
create index if not exists olaylar_t_idx on public.olaylar(t desc);
alter table public.olaylar enable row level security;
drop policy if exists olay_ekle on public.olaylar;
create policy olay_ekle on public.olaylar for insert to anon, authenticated with check (true);
revoke all on public.olaylar from anon, authenticated;
grant insert on public.olaylar to anon, authenticated;

-- ---------- yardımcı: tablo yoksa boş döner ----------
create or replace function public._say(t text) returns bigint
language plpgsql security definer set search_path=public as $$
declare n bigint;
begin execute format('select count(*) from public.%I',t) into n; return n;
exception when undefined_table then return null; end $$;
revoke all on function public._say(text) from public, anon, authenticated;

-- ---------- istatistik (yalnız yönetici çağırabilir) ----------
create or replace function public.istatistik() returns jsonb
language plpgsql stable security definer set search_path=public as $$
declare r jsonb;
begin
  if not public.yonetici_mi() then raise exception 'yetkisiz'; end if;
  select jsonb_build_object(
    'uye_toplam',(select count(*) from auth.users),
    'uye_onayli',(select count(*) from auth.users where email_confirmed_at is not null),
    'uye_son7',(select count(*) from auth.users where created_at>now()-interval '7 days'),
    'uye_son30',(select count(*) from auth.users where created_at>now()-interval '30 days'),
    'hoca',(select count(*) from public.profiles where rol='hoca'),
    'sinif',public._say('siniflar'),'odev',public._say('odevler'),'teslim',public._say('teslimler'),'paylasim',public._say('paylasim'),
    'ziyaretci_bugun',(select count(distinct coalesce(kullanici::text,cihaz)) from public.olaylar where tur='ziyaret' and t>=date_trunc('day',now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul'),
    'ziyaretci_7g',(select count(distinct coalesce(kullanici::text,cihaz)) from public.olaylar where tur='ziyaret' and t>now()-interval '7 days'),
    'ziyaretci_30g',(select count(distinct coalesce(kullanici::text,cihaz)) from public.olaylar where tur='ziyaret' and t>now()-interval '30 days'),
    'aktif_uye_7g',(select count(distinct kullanici) from public.olaylar where kullanici is not null and t>now()-interval '7 days'),
    'aktif_uye_30g',(select count(distinct kullanici) from public.olaylar where kullanici is not null and t>now()-interval '30 days'),
    'gunluk',(select coalesce(jsonb_agg(jsonb_build_object('gun',g,'ziyaretci',z,'uye',u) order by g),'[]'::jsonb) from (
        select (t at time zone 'Europe/Istanbul')::date g,count(distinct coalesce(kullanici::text,cihaz)) z,count(distinct kullanici) u
        from public.olaylar where tur='ziyaret' and t>now()-interval '14 days' group by 1) x),
    'sekmeler',(select coalesce(jsonb_agg(jsonb_build_object('ad',ad,'sayi',s,'kisi',k) order by s desc),'[]'::jsonb) from (
        select ad,count(*) s,count(distinct coalesce(kullanici::text,cihaz)) k from public.olaylar where tur='sekme' and t>now()-interval '30 days' group by ad) x),
    'kilitler',(select coalesce(jsonb_agg(jsonb_build_object('ad',ad,'sayi',s,'kisi',k) order by s desc),'[]'::jsonb) from (
        select ad,count(*) s,count(distinct coalesce(kullanici::text,cihaz)) k from public.olaylar where tur='kilit' and t>now()-interval '30 days' group by ad) x),
    'islemler',(select coalesce(jsonb_agg(jsonb_build_object('ad',ad,'sayi',s,'kisi',k) order by s desc),'[]'::jsonb) from (
        select ad,count(*) s,count(distinct coalesce(kullanici::text,cihaz)) k from public.olaylar where tur='islem' and t>now()-interval '30 days' group by ad) x),
    'surumler',(select coalesce(jsonb_agg(jsonb_build_object('ad',surum,'kisi',k) order by k desc),'[]'::jsonb) from (
        select surum,count(distinct coalesce(kullanici::text,cihaz)) k from public.olaylar where tur='ziyaret' and t>now()-interval '7 days' group by surum) x),
    'son_uyeler',(select coalesce(jsonb_agg(jsonb_build_object('ad',ad,'eposta',em,'kayit',kt,'son_giris',sg) order by kt desc),'[]'::jsonb) from (
        select coalesce(raw_user_meta_data->>'ad','') ad,email em,created_at kt,last_sign_in_at sg from auth.users order by created_at desc limit 15) x)
  ) into r;
  return r;
end $$;

revoke all on function public.istatistik() from public, anon;
revoke all on function public.yonetici_mi() from public, anon;
grant execute on function public.istatistik() to authenticated;
grant execute on function public.yonetici_mi() to authenticated;

-- ---------- KENDİNİZİ YÖNETİCİ YAPIN (e-postanızı yazıp bu satırı ayrıca çalıştırın) ----------
-- insert into public.yoneticiler(user_id) select id from auth.users where email='EPOSTANIZ@ornek.com' on conflict do nothing;
