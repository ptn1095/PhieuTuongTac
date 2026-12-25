-- =====================================================================
-- KHẢO SÁT SAU KHI TẢI CHỨNG NHẬN (Thất vọng – Vui – Tuyệt vời) của các bài học ClickLearn, bài slide zoom
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao, không mất dữ liệu.
--
-- Học sinh (khách, không đăng nhập) CHỈ gửi được phiếu qua hàm ks_gui, không đọc, sửa, xoá được gì.
-- Cô (đăng nhập ClassLive) đọc phiếu ở trang Khảo sát học sinh.
-- =====================================================================
create table if not exists public.khaosat_cn (
  id         uuid primary key,                     -- máy học sinh tạo: gửi lại khi mạng yếu không bị trùng
  owner      uuid not null references auth.users(id) on delete cascade,
  bai        text not null,                        -- mã bài
  ten_bai    text not null default '',
  bo         text not null default '',             -- bộ bài (Tin học 5, Công nghệ vui…)
  ten        text not null,
  lop        text not null default '',
  muc        smallint not null check (muc in (1, 3, 4)),   -- 1 thất vọng • 3 vui • 4 tuyệt vời (như ClassLive)
  ghi_chu    text,
  created_at timestamptz not null default now(),
  constraint khaosat_cn_lydo check (muc <> 1 or ghi_chu is not null)
);
create index if not exists khaosat_cn_owner_idx on public.khaosat_cn (owner, created_at desc);

-- phiếu của các bài có sẵn trên web gửi về cho ai: tài khoản có nhiều phiên ClassLive nhất (chỉ chọn một lần)
create table if not exists public.khaosat_cn_chu (mot boolean primary key default true check (mot), owner uuid not null references auth.users(id) on delete cascade);
insert into public.khaosat_cn_chu (owner) select owner from public.sessions group by owner order by count(*) desc limit 1 on conflict do nothing;

alter table public.khaosat_cn enable row level security;
alter table public.khaosat_cn_chu enable row level security;
drop policy if exists khaosat_cn_cua_co on public.khaosat_cn;
create policy khaosat_cn_cua_co on public.khaosat_cn for select to authenticated using (owner = auth.uid());
revoke all on public.khaosat_cn, public.khaosat_cn_chu from anon, authenticated;
grant select on public.khaosat_cn to authenticated;

create or replace function public.ks_gui(p_id uuid, p_bai text, p_ten_bai text, p_bo text, p_ten text, p_lop text, p_muc int, p_ghi_chu text, p_zoom uuid default null)
returns void language plpgsql volatile security definer set search_path = public as $$
declare v_owner uuid; v_ten text := btrim(regexp_replace(coalesce(p_ten, ''), '\s+', ' ', 'g')); v_gc text := nullif(left(btrim(coalesce(p_ghi_chu, '')), 1000), '');
begin
  if p_id is null or p_muc is null or p_muc not in (1, 3, 4) or coalesce(btrim(p_bai), '') = '' or length(v_ten) < 2 then raise exception 'Phiếu chưa đủ thông tin'; end if;
  if p_muc = 1 and v_gc is null then raise exception 'Em viết lý do nhé'; end if;
  -- bài cô tự tạo (slide zoom): gửi về đúng cô có bài đó; bài có sẵn: gửi về cô chủ trang
  if p_zoom is not null then select owner into v_owner from ts_decks where id = p_zoom and cong_khai;
  else select owner into v_owner from khaosat_cn_chu; end if;
  if v_owner is null then raise exception 'Không tìm thấy bài học'; end if;
  if (select count(*) from khaosat_cn where owner = v_owner and created_at > now() - interval '1 hour') >= 3000 then raise exception 'Gửi quá nhiều, thử lại sau'; end if;
  insert into khaosat_cn (id, owner, bai, ten_bai, bo, ten, lop, muc, ghi_chu)
  values (p_id, v_owner, left(btrim(p_bai), 60), left(btrim(coalesce(p_ten_bai, '')), 160), left(btrim(coalesce(p_bo, '')), 60), left(v_ten, 60), left(btrim(coalesce(p_lop, '')), 20), p_muc, v_gc)
  on conflict (id) do nothing;
end $$;
revoke all on function public.ks_gui(uuid, text, text, text, text, text, int, text, uuid) from public;
grant execute on function public.ks_gui(uuid, text, text, text, text, text, int, text, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
-- chạy xong hiện email của cô ở bảng kết quả là đúng
select u.email as "Phiếu khảo sát sẽ gửi về tài khoản" from public.khaosat_cn_chu c join auth.users u on u.id = c.owner;
