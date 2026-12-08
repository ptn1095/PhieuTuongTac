-- =====================================================================
-- Tạo slide – mục "Bài đang làm" (lưu bài trên Supabase, cùng dự án với ClassLive)
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao.
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.ts_decks (
  id             uuid primary key default gen_random_uuid(),
  owner          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title          text not null default 'Bài mới',
  theme          text not null default 'hocduong',
  so_slide       int  not null default 0,
  deck           jsonb not null default '{}'::jsonb,     -- toàn bộ nội dung các slide
  nguon          text not null default '',               -- tên file / link gốc
  downloaded_at  timestamptz,                             -- lần tải PowerPoint gần nhất
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists ts_decks_owner_idx on public.ts_decks (owner, updated_at desc);

create or replace function public.ts_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists ts_touch on public.ts_decks;
create trigger ts_touch before update on public.ts_decks for each row execute function public.ts_touch();

-- Mỗi giáo viên chỉ thấy, sửa, xoá bài của mình
alter table public.ts_decks enable row level security;
drop policy if exists own_ts_decks on public.ts_decks;
create policy own_ts_decks on public.ts_decks for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- Cho phép trang web (tài khoản đã đăng nhập) đọc/ghi bảng này – dự án tắt quyền mặc định nên phải cấp rõ
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.ts_decks to authenticated;

-- Báo cho máy chủ nhận bảng mới ngay
notify pgrst, 'reload schema';

-- ===== Slide zoom cho học sinh (đưa vào Thư viện bài giảng) =====
alter table public.ts_decks add column if not exists cong_khai boolean not null default false;
alter table public.ts_decks add column if not exists zoom jsonb;
drop policy if exists ts_decks_xem_cong_khai on public.ts_decks;
create policy ts_decks_xem_cong_khai on public.ts_decks for select to anon, authenticated using (cong_khai);
grant select on public.ts_decks to anon;
notify pgrst, 'reload schema';
