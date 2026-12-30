-- =====================================================================
-- GIỮ KHO SUPABASE HOẠT ĐỘNG: một ô ghi nhỏ, tách riêng khỏi dữ liệu của cô
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao, không mất dữ liệu.
--
-- Bảng giu_kho luôn chỉ có MỘT dòng (giờ ghi gần nhất và số lần ghi), nên không phình ra.
-- Không đụng tới bài giảng, bài nộp, điểm hay khảo sát.
-- Lịch tự động (.github/workflows/giu-kho-supabase.yml) chỉ gọi được hàm giu_kho_ghi.
-- =====================================================================
create table if not exists public.giu_kho (
  mot     boolean primary key default true check (mot),   -- chỉ cho phép một dòng
  luc     timestamptz not null default now(),
  so_lan  bigint not null default 0
);
alter table public.giu_kho enable row level security;
revoke all on public.giu_kho from anon, authenticated;

create or replace function public.giu_kho_ghi() returns timestamptz
language sql security definer set search_path = '' as $$
  insert into public.giu_kho as g (mot, luc, so_lan) values (true, now(), 1)
  on conflict (mot) do update set luc = now(), so_lan = g.so_lan + 1
  returning luc;
$$;
revoke all on function public.giu_kho_ghi() from public;
grant execute on function public.giu_kho_ghi() to anon, authenticated;

notify pgrst, 'reload schema';
select public.giu_kho_ghi() as da_ghi_luc;
