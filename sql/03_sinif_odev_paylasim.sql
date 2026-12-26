-- Nota Defteri · Aşama 3: sınıf, ödev, teslim, bağlantıyla paylaşım
-- Supabase > SQL Editor'a yapıştırıp "Run" deyin. Tekrar çalıştırmak zararsızdır.

-- ---------- yardımcı işlevler (RLS özyinelemesini önler) ----------
create or replace function public.hoca_mi() returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from profiles where id=auth.uid() and rol='hoca') $$;

-- ---------- tablolar ----------
create table if not exists public.siniflar(
  id uuid primary key default gen_random_uuid(),
  ad text not null check (char_length(ad) between 1 and 60),
  hoca uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kod text not null unique default upper(substr(md5(random()::text||clock_timestamp()::text),1,6)),
  olusturma timestamptz not null default now());

create table if not exists public.sinif_uyeler(
  sinif uuid not null references public.siniflar(id) on delete cascade,
  ogrenci uuid not null references auth.users(id) on delete cascade,
  ad text not null check (char_length(ad) between 1 and 40),
  katilma timestamptz not null default now(),
  primary key(sinif,ogrenci));

create table if not exists public.odevler(
  id uuid primary key default gen_random_uuid(),
  sinif uuid not null references public.siniflar(id) on delete cascade,
  baslik text not null check (char_length(baslik) between 1 and 100),
  aciklama text check (char_length(aciklama)<=2000),
  eser text check (char_length(eser)<=600000),   -- hocanın verdiği nota (isteğe bağlı)
  son_tarih date,
  olusturma timestamptz not null default now());

create table if not exists public.teslimler(
  id uuid primary key default gen_random_uuid(),
  odev uuid not null references public.odevler(id) on delete cascade,
  ogrenci uuid not null references auth.users(id) on delete cascade,
  ad text,
  eser text check (char_length(eser)<=600000),
  ogrenci_notu text check (char_length(ogrenci_notu)<=1000),
  durum text not null default 'teslim' check (durum in ('teslim','duzeltme','tamam')),
  hoca_notu text check (char_length(hoca_notu)<=2000),
  puan int check (puan between 0 and 100),
  t timestamptz not null default now(),
  unique(odev,ogrenci));

create table if not exists public.paylasim(
  kod text primary key default upper(substr(md5(random()::text||clock_timestamp()::text),1,8)),
  sahip uuid not null default auth.uid() references auth.users(id) on delete cascade,
  baslik text,
  eser text not null check (char_length(eser)<=600000),
  olusturma timestamptz not null default now());

-- ---------- üyelik/sahiplik işlevleri ----------
create or replace function public.sinif_hocasi(s uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from siniflar where id=s and hoca=auth.uid()) $$;
create or replace function public.sinif_uyesi(s uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from sinif_uyeler where sinif=s and ogrenci=auth.uid()) $$;
create or replace function public.odev_hocasi(o uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(select 1 from odevler d join siniflar s on s.id=d.sinif where d.id=o and s.hoca=auth.uid()) $$;

-- ---------- RLS ----------
alter table siniflar enable row level security;
alter table sinif_uyeler enable row level security;
alter table odevler enable row level security;
alter table teslimler enable row level security;
alter table paylasim enable row level security;

drop policy if exists sinif_oku on siniflar;
create policy sinif_oku on siniflar for select to authenticated using (hoca=auth.uid() or sinif_uyesi(id));
drop policy if exists sinif_ekle on siniflar;
create policy sinif_ekle on siniflar for insert to authenticated with check (hoca=auth.uid() and hoca_mi());
drop policy if exists sinif_degis on siniflar;
create policy sinif_degis on siniflar for update to authenticated using (hoca=auth.uid()) with check (hoca=auth.uid());
drop policy if exists sinif_sil on siniflar;
create policy sinif_sil on siniflar for delete to authenticated using (hoca=auth.uid());

drop policy if exists uye_oku on sinif_uyeler;
create policy uye_oku on sinif_uyeler for select to authenticated using (ogrenci=auth.uid() or sinif_hocasi(sinif));
drop policy if exists uye_sil on sinif_uyeler;
create policy uye_sil on sinif_uyeler for delete to authenticated using (ogrenci=auth.uid() or sinif_hocasi(sinif));

drop policy if exists odev_oku on odevler;
create policy odev_oku on odevler for select to authenticated using (sinif_hocasi(sinif) or sinif_uyesi(sinif));
drop policy if exists odev_ekle on odevler;
create policy odev_ekle on odevler for insert to authenticated with check (sinif_hocasi(sinif));
drop policy if exists odev_degis on odevler;
create policy odev_degis on odevler for update to authenticated using (sinif_hocasi(sinif)) with check (sinif_hocasi(sinif));
drop policy if exists odev_sil on odevler;
create policy odev_sil on odevler for delete to authenticated using (sinif_hocasi(sinif));

drop policy if exists teslim_oku on teslimler;
create policy teslim_oku on teslimler for select to authenticated using (ogrenci=auth.uid() or odev_hocasi(odev));
-- teslim yazma yalnızca aşağıdaki işlevlerle yapılır (doğrudan insert/update yok)

drop policy if exists pay_oku on paylasim;
create policy pay_oku on paylasim for select to authenticated using (sahip=auth.uid());
drop policy if exists pay_ekle on paylasim;
create policy pay_ekle on paylasim for insert to authenticated with check (sahip=auth.uid());
drop policy if exists pay_sil on paylasim;
create policy pay_sil on paylasim for delete to authenticated using (sahip=auth.uid());

-- ---------- işlevler (RPC) ----------
create or replace function public.sinifa_katil(p_kod text, p_ad text) returns uuid
language plpgsql security definer set search_path=public as $$
declare s uuid;
begin
  if auth.uid() is null then raise exception 'giris gerekli'; end if;
  select id into s from siniflar where kod=upper(trim(p_kod));
  if s is null then raise exception 'sinif bulunamadi'; end if;
  insert into sinif_uyeler(sinif,ogrenci,ad) values(s,auth.uid(),left(trim(p_ad),40))
    on conflict(sinif,ogrenci) do update set ad=excluded.ad;
  return s;
end $$;

create or replace function public.teslim_et(p_odev uuid, p_eser text, p_not text) returns void
language plpgsql security definer set search_path=public as $$
declare s uuid; a text;
begin
  select sinif into s from odevler where id=p_odev;
  if s is null or not sinif_uyesi(s) then raise exception 'yetki yok'; end if;
  select ad into a from sinif_uyeler where sinif=s and ogrenci=auth.uid();
  insert into teslimler(odev,ogrenci,ad,eser,ogrenci_notu,durum,t)
    values(p_odev,auth.uid(),a,p_eser,left(p_not,1000),'teslim',now())
    on conflict(odev,ogrenci) do update
      set eser=excluded.eser, ogrenci_notu=excluded.ogrenci_notu, ad=excluded.ad, durum='teslim', t=now();
end $$;

create or replace function public.teslim_degerlendir(p_teslim uuid, p_durum text, p_not text, p_puan int) returns void
language plpgsql security definer set search_path=public as $$
declare o uuid;
begin
  select odev into o from teslimler where id=p_teslim;
  if o is null or not odev_hocasi(o) then raise exception 'yetki yok'; end if;
  if p_durum not in ('teslim','duzeltme','tamam') then raise exception 'gecersiz durum'; end if;
  update teslimler set durum=p_durum, hoca_notu=left(p_not,2000), puan=p_puan where id=p_teslim;
end $$;

-- bağlantıyı bilen herkes (giriş yapmadan) tek bir paylaşımı okuyabilir
create or replace function public.paylasim_getir(p_kod text) returns table(baslik text, eser text)
language sql stable security definer set search_path=public as $$
  select baslik, eser from paylasim where kod=upper(trim(p_kod)) $$;

revoke all on function public.sinifa_katil(text,text), public.teslim_et(uuid,text,text),
  public.teslim_degerlendir(uuid,text,text,int), public.paylasim_getir(text) from public;
grant execute on function public.sinifa_katil(text,text), public.teslim_et(uuid,text,text),
  public.teslim_degerlendir(uuid,text,text,int) to authenticated;
grant execute on function public.paylasim_getir(text) to anon, authenticated;
grant execute on function public.hoca_mi(), public.sinif_hocasi(uuid), public.sinif_uyesi(uuid), public.odev_hocasi(uuid) to authenticated;

grant select,insert,update,delete on siniflar,sinif_uyeler,odevler,teslimler,paylasim to authenticated;
