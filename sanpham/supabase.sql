-- =====================================================================
-- SẢN PHẨM HỌC SINH – PHIÊN BẢN 2 (21/12/2026: chấm bài, link phụ huynh, Claude tự chấm) – học sinh nộp Scratch, Word, Excel, PDF, link Canva không cần đăng nhập
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao.
--
-- Học sinh (khách, không đăng nhập) CHỈ được:
--   • tải file .sb3 (tối đa 100 MB; gói Supabase miễn phí chỉ cho tối đa 50 MB/file) vào thư mục của hộp đang MỞ nhận bài,
--   • ghi tên + lớp qua hàm sp_nop (kiểm tra lớp, tên chỉ có chữ cái),
--   • xem TÊN các bạn đã nộp của lớp (sp_ds) – không thấy file, không xem/tải được.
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
-- nộp theo từng bài: danh sách bài cô giao [{id, ten, mo}] và bài em chọn khi nộp
alter table public.sp_hop add column if not exists bai jsonb not null default '[]'::jsonb;
alter table public.sp_bai add column if not exists bai_id text;
-- 5 hộp sản phẩm: scratch (.sb3) · word (.docx/.doc) · excel (.xlsx/.xls) · pdf (.pdf) · canva (đường link)
alter table public.sp_bai add column if not exists loai text not null default 'scratch';
alter table public.sp_bai add column if not exists link text;
alter table public.sp_bai alter column path drop not null;
-- một lần nộp có thể gồm nhiều file khác loại (mỗi loại một ô đính kèm): các dòng cùng một 'nhom'
alter table public.sp_bai add column if not exists nhom uuid;
-- chấm điểm thường xuyên (Tiểu học): T = Hoàn thành tốt · H = Hoàn thành · C = Chưa hoàn thành, kèm nhận xét của cô
alter table public.sp_bai add column if not exists muc text;
alter table public.sp_bai add column if not exists nhan_xet text;
alter table public.sp_bai add column if not exists cham_luc timestamptz;
alter table public.sp_bai add column if not exists cham_boi text;   -- 'claude' = Claude tự chấm (cô xem lại); trống = cô chấm
alter table public.sp_bai drop constraint if exists sp_bai_muc_ck;
alter table public.sp_bai add constraint sp_bai_muc_ck check (muc is null or muc in ('T','H','C'));
create index if not exists sp_bai_owner_idx on public.sp_bai (owner, created_at desc);

alter table public.sp_hop enable row level security;
alter table public.sp_bai enable row level security;
drop policy if exists sp_hop_cua_co on public.sp_hop;
create policy sp_hop_cua_co on public.sp_hop for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists sp_bai_cua_co on public.sp_bai;
create policy sp_bai_cua_co on public.sp_bai for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

-- trang XEM cho phụ huynh: mỗi học sinh một đường link bí mật, chỉ xem sản phẩm của em đó (không sửa, không xoá, không thấy bạn khác)
create table if not exists public.sp_xem (
  token      text primary key default encode(gen_random_bytes(12), 'hex'),
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lop        text not null,
  ten        text not null,                     -- tên học sinh (theo danh sách lớp)
  ten_ds     text[] not null default '{}',      -- các cách em đã gõ tên khi nộp
  hien_cham  boolean not null default true,     -- phụ huynh thấy mức đánh giá + nhận xét của cô
  created_at timestamptz not null default now(),
  unique (owner, lop, ten)
);
-- link chung cả lớp: phụ huynh chọn tên con, chỉ thấy sản phẩm (không thấy mức chấm, nhận xét)
alter table public.sp_xem add column if not exists ca_lop boolean not null default false;
-- link cho trợ lý chấm (Claude): CHỈ ĐỌC toàn bộ bài đã nộp để đề xuất mức chấm; cô tắt link lúc nào cũng được
alter table public.sp_xem add column if not exists tro_ly boolean not null default false;
alter table public.sp_xem enable row level security;
drop policy if exists sp_xem_cua_co on public.sp_xem;
create policy sp_xem_cua_co on public.sp_xem for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.sp_hop, public.sp_bai, public.sp_xem to authenticated;
revoke all on public.sp_hop, public.sp_bai, public.sp_xem from anon;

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
  return json_build_object('hop', h.owner, 'ma', h.ma, 'mo', h.mo, 'lop', h.lop,
    'bai', coalesce((select json_agg(json_build_object('id', x->>'id', 'ten', x->>'ten', 'loai', coalesce(x->>'loai', 'scratch'), 'loais', coalesce(x->'loais', jsonb_build_array(coalesce(x->>'loai', 'scratch'))), 'lop', x->'lop')) from jsonb_array_elements(h.bai) x
                     where coalesce((x->>'mo')::boolean, true)), '[]'::json));
end $$;

-- hộp có đang mở không (dùng trong quyền tải file)
create or replace function public.sp_dang_mo(p_owner text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sp_hop where owner::text = p_owner and mo)
$$;

drop function if exists public.sp_nop(text, text, text, text, int);
drop function if exists public.sp_nop(text, text, text, text, int, text);
drop function if exists public.sp_nop(text, text, text, text, int, text, text);
create or replace function public.sp_nop(p_ma text, p_lop text, p_ten text, p_path text, p_kb int, p_bai text default null, p_link text default null,
  p_loai text default null, p_nhom uuid default null) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare h public.sp_hop; t text; r uuid; lo text := 'scratch'; duoi text;
begin
  h := public.sp_tim_hop(p_ma);
  if h.owner is null then raise exception 'Không tìm thấy hộp nộp bài'; end if;
  if not h.mo then raise exception 'Cô đang đóng hộp nộp bài'; end if;
  if not (p_lop = any(h.lop)) then raise exception 'Lớp không có trong danh sách'; end if;
  t := regexp_replace(trim(coalesce(p_ten, '')), '\s+', ' ', 'g');
  if length(t) < 2 or length(t) > 50 or t ~ '[\x01-\x1F!-@\[-`{-\x7F]' then raise exception 'Tên chỉ được có chữ cái và dấu cách'; end if;
  -- cô có giao bài đang mở thì em phải chọn đúng một bài đang mở; loại sản phẩm theo bài
  if exists (select 1 from jsonb_array_elements(h.bai) x where coalesce((x->>'mo')::boolean, true)) then
    -- các loại bài này nhận (mỗi loại một ô đính kèm); p_loai phải nằm trong đó
    select case when coalesce(p_loai, '') = '' then coalesce(x->'loais'->>0, x->>'loai', 'scratch')
                when coalesce(x->'loais', jsonb_build_array(coalesce(x->>'loai', 'scratch'))) ? p_loai then p_loai end
      into lo from jsonb_array_elements(h.bai) x where coalesce((x->>'mo')::boolean, true) and x->>'id' = p_bai;
    if lo is null then raise exception 'Em chọn bài cần nộp nhé'; end if;
    -- bài chỉ giao cho một số lớp thì lớp của em phải có trong đó
    if exists (select 1 from jsonb_array_elements(h.bai) x where x->>'id' = p_bai and jsonb_typeof(x->'lop') = 'array'
               and jsonb_array_length(x->'lop') > 0 and not (x->'lop' ? p_lop)) then
      raise exception 'Bài này cô không giao cho lớp em'; end if;
  else p_bai := null; lo := 'scratch'; end if;
  if lo = 'canva' then
    p_link := trim(coalesce(p_link, ''));
    if p_link !~ '^https://([A-Za-z0-9-]+\.)?canva\.(com|link)/[^\s<>"'']{3,}$' or length(p_link) > 500 then raise exception 'Đường link Canva chưa đúng'; end if;
    insert into public.sp_bai (owner, lop, ten, path, kb, bai_id, loai, link) values (h.owner, p_lop, t, null, 0, p_bai, lo, p_link) returning id into r;
    update public.sp_bai set nhom = coalesce(p_nhom, r) where id = r;
    return r;
  end if;
  duoi := case lo when 'word' then '(docx|doc)' when 'excel' then '(xlsx|xls)' when 'pdf' then 'pdf' else 'sb3' end;
  if p_path !~ ('^' || h.owner::text || '/[A-Za-z0-9-]+/[A-Za-z0-9-]+\.' || duoi || '$') then raise exception 'File không đúng loại cô yêu cầu'; end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'sanpham' and o.name = p_path) then raise exception 'Chưa thấy file đã tải lên'; end if;
  insert into public.sp_bai (owner, lop, ten, path, kb, bai_id, loai) values (h.owner, p_lop, t, p_path, greatest(0, least(coalesce(p_kb, 0), 110000)), p_bai, lo)
  returning id into r;
  update public.sp_bai set nhom = coalesce(p_nhom, r) where id = r;
  return r;
end $$;

-- học sinh chỉ thấy TÊN các bạn đã nộp (để có động lực), không thấy file, không xem/tải được
drop function if exists public.sp_ds(text, text);
create or replace function public.sp_ds(p_ma text, p_lop text, p_bai text default null) returns table (ten text, so_lan int, lan_cuoi timestamptz)
language sql stable security definer set search_path = public as $$
  select coalesce(b.ten_sua, b.ten), count(distinct coalesce(b.nhom, b.id))::int, max(b.created_at)
  from public.sp_bai b, public.sp_tim_hop(p_ma) h
  where b.owner = h.owner and b.lop = p_lop and (coalesce(p_bai, '') = '' or b.bai_id = p_bai)
  group by 1 order by 3 desc limit 400
$$;

grant execute on function public.sp_thong_tin(text), public.sp_dang_mo(text), public.sp_nop(text, text, text, text, int, text, text, text, uuid), public.sp_ds(text, text, text) to anon, authenticated;

-- phụ huynh mở link: chỉ đọc sản phẩm của đúng một em
--   link riêng (nút 👪 trên thẻ bài): thấy sản phẩm + mức chấm, nhận xét (nếu cô cho)
--   link chung cả lớp: không có p_ten → trả danh sách tên các em đã nộp; có p_ten → sản phẩm của em đó, KHÔNG có mức chấm, nhận xét
drop function if exists public.sp_xem_hs(text);
create or replace function public.sp_xem_hs(p_t text, p_ten text default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare x public.sp_xem; v_cham boolean; v_ds text[]; v_ten text;
begin
  if length(coalesce(p_t, '')) < 16 then return null; end if;
  select * into x from public.sp_xem where token = p_t;
  if x.token is null then return null; end if;
  if x.ca_lop then
    if coalesce(trim(p_ten), '') = '' then
      return json_build_object('ca_lop', true, 'lop', x.lop,
        'ds', coalesce((select json_agg(t order by t) from (select distinct coalesce(b.ten_sua, b.ten) t from public.sp_bai b
                         where b.owner = x.owner and b.lop = x.lop limit 300) q), '[]'::json));
    end if;
    v_ten := trim(p_ten); v_ds := array[v_ten]; v_cham := false;
  else v_ten := x.ten; v_ds := x.ten_ds; v_cham := x.hien_cham; end if;
  return json_build_object('ten', v_ten, 'lop', x.lop, 'hien_cham', v_cham, 'ca_lop', x.ca_lop,
    'bai', coalesce((select json_agg(r order by r.created_at desc) from (
      select coalesce((select y->>'ten' from public.sp_hop h, jsonb_array_elements(h.bai) y where h.owner = x.owner and y->>'id' = b.bai_id limit 1), '') as bai,
             b.loai, b.path, b.link, b.kb, b.created_at, coalesce(b.nhom, b.id) as nhom,
             case when v_cham then b.muc end as muc, case when v_cham then b.nhan_xet end as nhan_xet
      from public.sp_bai b
      where b.owner = x.owner and b.lop = x.lop
        and (coalesce(b.ten_sua, b.ten) = any(v_ds) or (not x.ca_lop and lower(coalesce(b.ten_sua, b.ten)) = lower(v_ten)))
      order by b.created_at desc limit 300) r), '[]'::json));
end $$;
grant execute on function public.sp_xem_hs(text, text) to anon, authenticated;

-- trợ lý chấm: đọc danh sách bài đã nộp (chỉ đọc; kết quả chấm do cô tự nhập vào trang)
create or replace function public.sp_cham_ds(p_t text) returns json
language plpgsql stable security definer set search_path = public as $$
declare x public.sp_xem; h public.sp_hop;
begin
  if length(coalesce(p_t, '')) < 16 then return null; end if;
  select * into x from public.sp_xem where token = p_t and tro_ly;
  if x.token is null then return null; end if;
  select * into h from public.sp_hop where owner = x.owner;
  return json_build_object('bai_giao', h.bai, 'lop', h.lop,
    'bai', coalesce((select json_agg(r order by r.created_at) from (
      select b.id, b.lop, coalesce(b.ten_sua, b.ten) as ten, b.bai_id, b.loai, b.path, b.link, b.kb, b.created_at, coalesce(b.nhom, b.id) as nhom, b.muc, b.nhan_xet, b.cham_boi
      from public.sp_bai b where b.owner = x.owner order by b.created_at limit 5000) r), '[]'::json));
end $$;
grant execute on function public.sp_cham_ds(text) to anon, authenticated;

-- Claude tự chấm: chỉ ghi mức + nhận xét cho lượt nộp CHƯA chấm (không bao giờ đè mức cô đã chấm)
create or replace function public.sp_cham_ghi(p_t text, p_id uuid, p_muc text, p_nx text default null) returns int
language plpgsql volatile security definer set search_path = public as $$
declare x public.sp_xem; b public.sp_bai; n int;
begin
  if length(coalesce(p_t, '')) < 16 then raise exception 'Link không đúng'; end if;
  select * into x from public.sp_xem where token = p_t and tro_ly;
  if x.token is null then raise exception 'Link đã tắt'; end if;
  if p_muc not in ('T','H','C') then raise exception 'Mức không đúng'; end if;
  select * into b from public.sp_bai where id = p_id and owner = x.owner;
  if b.id is null then raise exception 'Không thấy bài'; end if;
  update public.sp_bai set muc = p_muc, nhan_xet = left(nullif(trim(p_nx), ''), 300), cham_luc = now(), cham_boi = 'claude'
   where owner = x.owner and coalesce(nhom, id) = coalesce(b.nhom, b.id) and muc is null;
  get diagnostics n = row_count; return n;
end $$;
grant execute on function public.sp_cham_ghi(text, uuid, text, text) to anon, authenticated;

-- ---------- kho tệp 'sanpham' ----------
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit) values ('sanpham', 'sanpham', true, 104857600)
      on conflict (id) do update set public = true, file_size_limit = 104857600;
    -- khách chỉ được THÊM file (.sb3 .docx .doc .xlsx .xls .pdf) vào thư mục của hộp đang mở (không ghi đè, không xoá)
    drop policy if exists sp_hs_nop on storage.objects;
    create policy sp_hs_nop on storage.objects for insert to anon, authenticated
      with check (bucket_id = 'sanpham' and lower(storage.extension(name)) in ('sb3','docx','doc','xlsx','xls','pdf') and public.sp_dang_mo((storage.foldername(name))[1]));
    drop policy if exists sp_co_xoa on storage.objects;
    create policy sp_co_xoa on storage.objects for delete to authenticated
      using (bucket_id = 'sanpham' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;

notify pgrst, 'reload schema';
