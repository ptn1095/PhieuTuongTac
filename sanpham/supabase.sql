-- =====================================================================
-- SẢN PHẨM HỌC SINH – học sinh nộp file Scratch (.sb3) không cần đăng nhập
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao.
--
-- Học sinh (khách, không đăng nhập) CHỈ được:
--   • tải file .sb3 (tối đa 20 MB) vào thư mục của hộp đang MỞ nhận bài,
--   • ghi tên + lớp qua hàm sp_nop (kiểm tra lớp, tên chỉ có chữ cái),
--   • xem danh sách bài đã nộp của lớp (sp_ds).
-- Không sửa, không xoá được gì. Cô (đăng nhập) xem, sửa tên, xếp thư mục, xoá.
-- =====================================================================
create extension if not exists pgcrypto;

-- Hộp nhận bài của cô: mã hộp (đường link cho học sinh), đóng/mở, các lớp, thư mục
create table if not exists public.sp_hop (
  owner      uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  ma         text not null unique default substr(md5(gen_random_uuid()::text), 1, 6),
  mo         boolean not null default true,
  lop        text[] not null default array['3A4','3A5','3A6','5A1'],
  thu_muc    jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Mỗi lần nộp là một dòng (một em nộp được nhiều lần)
create table if not exists public.sp_bai (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null references auth.users(id) on delete cascade,
  lop        text not null,
  ten        text not null,           -- tên em tự gõ
  ten_sua    text,                    -- tên đúng theo danh sách lớp (máy cô tự sửa / cô chọn)
  thu_muc    text,                    -- id thư mục của cô
  path       text not null,           -- đường dẫn file trong kho tệp 'sanpham'
  kb         int  not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists sp_bai_owner_idx on public.sp_bai (owner, created_at desc);

alter table public.sp_hop enable row level security;
alter table public.sp_bai enable row level security;
drop policy if exists sp_hop_cua_co on public.sp_hop;
create policy sp_hop_cua_co on public.sp_hop for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists sp_bai_cua_co on public.sp_bai;
create policy sp_bai_cua_co on public.sp_bai for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.sp_hop, public.sp_bai to authenticated;
revoke all on public.sp_hop, public.sp_bai from anon;

-- ---------- hàm cho học sinh (chạy với quyền máy chủ, chỉ làm đúng việc) ----------
-- tìm hộp: theo mã; không có mã thì lấy hộp duy nhất (nếu chỉ có một cô dùng)
create or replace function public.sp_tim_hop(p_ma text) returns public.sp_hop
language sql stable security definer set search_path = public as $$
  select h.* from public.sp_hop h
  where (coalesce(p_ma, '') <> '' and h.ma = lower(trim(p_ma)))
     or (coalesce(p_ma, '') = '' and (select count(*) from public.sp_hop) = 1)
  limit 1
$$;
revoke all on function public.sp_tim_hop(text) from public, anon, authenticated;

create or replace function public.sp_thong_tin(p_ma text) returns json
language plpgsql stable security definer set search_path = public as $$
declare h public.sp_hop;
begin
  h := public.sp_tim_hop(p_ma);
  if h.owner is null then return null; end if;
  return json_build_object('hop', h.owner, 'ma', h.ma, 'mo', h.mo, 'lop', h.lop);
end $$;

-- hộp có đang mở không (dùng trong quyền tải file)
create or replace function public.sp_dang_mo(p_owner text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sp_hop where owner::text = p_owner and mo)
$$;

create or replace function public.sp_nop(p_ma text, p_lop text, p_ten text, p_path text, p_kb int) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare h public.sp_hop; t text; r uuid;
begin
  h := public.sp_tim_hop(p_ma);
  if h.owner is null then raise exception 'Không tìm thấy hộp nộp bài'; end if;
  if not h.mo then raise exception 'Cô đang đóng hộp nộp bài'; end if;
  if not (p_lop = any(h.lop)) then raise exception 'Lớp không có trong danh sách'; end if;
  t := regexp_replace(trim(coalesce(p_ten, '')), '\s+', ' ', 'g');
  if length(t) < 2 or length(t) > 50 or t ~ '[\x01-\x1F!-@\[-`{-\x7F]' then raise exception 'Tên chỉ được có chữ cái và dấu cách'; end if;
  if p_path !~ ('^' || h.owner::text || '/[A-Za-z0-9-]+/[A-Za-z0-9-]+\.sb3$') then raise exception 'Đường dẫn file không hợp lệ'; end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'sanpham' and o.name = p_path) then raise exception 'Chưa thấy file đã tải lên'; end if;
  insert into public.sp_bai (owner, lop, ten, path, kb) values (h.owner, p_lop, t, p_path, greatest(0, least(coalesce(p_kb, 0), 100000)))
  returning id into r;
  return r;
end $$;

-- học sinh xem bài đã nộp của lớp (chỉ xem)
create or replace function public.sp_ds(p_ma text, p_lop text) returns table (ten text, created_at timestamptz, path text, kb int)
language sql stable security definer set search_path = public as $$
  select coalesce(b.ten_sua, b.ten), b.created_at, b.path, b.kb
  from public.sp_bai b, public.sp_tim_hop(p_ma) h
  where b.owner = h.owner and b.lop = p_lop
  order by b.created_at desc limit 400
$$;

grant execute on function public.sp_thong_tin(text), public.sp_dang_mo(text), public.sp_nop(text, text, text, text, int), public.sp_ds(text, text) to anon, authenticated;

-- ---------- kho tệp 'sanpham' ----------
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit) values ('sanpham', 'sanpham', true, 20971520)
      on conflict (id) do update set public = true, file_size_limit = 20971520;
    -- khách chỉ được THÊM file .sb3 vào thư mục của hộp đang mở (không ghi đè, không xoá)
    drop policy if exists sp_hs_nop on storage.objects;
    create policy sp_hs_nop on storage.objects for insert to anon, authenticated
      with check (bucket_id = 'sanpham' and storage.extension(name) = 'sb3' and public.sp_dang_mo((storage.foldername(name))[1]));
    drop policy if exists sp_co_xoa on storage.objects;
    create policy sp_co_xoa on storage.objects for delete to authenticated
      using (bucket_id = 'sanpham' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;

notify pgrst, 'reload schema';
