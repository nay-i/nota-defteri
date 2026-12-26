-- Nota Defteri · ödev türleri (eser, usul, makam, egzersiz). 03 numaralı dosyadan SONRA bir kez çalıştırın.
alter table public.odevler add column if not exists tur text not null default 'eser';
alter table public.odevler drop constraint if exists odevler_tur_check;
alter table public.odevler add constraint odevler_tur_check check (tur in ('eser','usul','makam','egzersiz'));
alter table public.odevler add column if not exists ayar text check (char_length(ayar)<=100);
