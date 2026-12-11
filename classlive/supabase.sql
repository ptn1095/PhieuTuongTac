-- =====================================================================
-- ClassLive – cơ sở dữ liệu Supabase
-- Cách dùng: Supabase → SQL Editor → New query → dán toàn bộ tệp này → Run.
-- Chạy lại nhiều lần không sao (tệp tự bỏ qua phần đã có).
-- =====================================================================
create extension if not exists pgcrypto;

-- ---------- Bảng ----------
create table if not exists public.lectures (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null default 'Bài giảng mới',
  items       jsonb not null default '[]'::jsonb,   -- danh sách slide (pdf / zoom / text / quiz)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.sessions (
  id                 uuid primary key default gen_random_uuid(),
  owner              uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lecture_id         uuid references public.lectures(id) on delete set null,
  title              text not null default '',
  join_code          text not null,
  items              jsonb not null default '[]'::jsonb,  -- bản chụp slide lúc tạo phiên (câu hỏi đã bỏ đáp án)
  settings           jsonb not null default '{}'::jsonb,  -- speed, autoOpen, showAnswer, showStats
  status             text not null default 'lobby' check (status in ('lobby','live','paused','ended')),
  current_slide      int  not null default 0,
  slide              jsonb not null default '{}'::jsonb,  -- nội dung công khai của slide hiện tại
  active_question_id text,
  question_status    text not null default 'none' check (question_status in ('none','open','closed')),
  question           jsonb,                               -- câu hỏi đang mở (không có đáp án)
  reveal             jsonb,                               -- đáp án / thống kê khi GV cho phép
  rev                bigint not null default 0,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  ended_at           timestamptz
);
create unique index if not exists sessions_code_open on public.sessions(join_code) where status <> 'ended';
create index if not exists sessions_owner on public.sessions(owner, created_at desc);

create table if not exists public.session_questions (
  session_id  uuid not null references public.sessions(id) on delete cascade,
  qid         text not null,
  body        jsonb not null,            -- {q, o:[4], why, img}
  answer      int  not null check (answer between 0 and 3),
  points      int  not null default 10,
  time_limit  int  not null default 0,   -- giây, 0 = không giới hạn
  opened_at   timestamptz,
  closes_at   timestamptz,
  closed_at   timestamptz,
  ord         int  not null default 0,
  primary key (session_id, qid)
);

create table if not exists public.participants (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.sessions(id) on delete cascade,
  name        text not null,
  lop         text not null default '',
  token       uuid not null unique default gen_random_uuid(),
  joined_at   timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);
create index if not exists participants_session on public.participants(session_id);
alter table public.participants add column if not exists lop text not null default '';
alter table public.participants add column if not exists pet text not null default '';   -- bạn đồng hành (trái cây / con vật)
-- chế độ học sinh tự chơi: mỗi em đi lần lượt từng câu
alter table public.participants add column if not exists self_idx int not null default 0;   -- số câu đã đi qua
alter table public.participants add column if not exists self_qid text;                      -- câu đang làm
alter table public.participants add column if not exists self_at  timestamptz;               -- lúc câu đang làm hiện ra
-- khảo sát cuối giờ: 1 thất vọng • 2 bình thường • 3 vui vẻ • 4 hứng thú
alter table public.participants add column if not exists sv_fun    smallint;   -- em có hứng thú với buổi học không
alter table public.participants add column if not exists sv_smooth smallint;   -- chương trình chạy có mượt không
alter table public.participants add column if not exists sv_note   text;       -- góp ý
alter table public.participants add column if not exists sv_at     timestamptz;

create table if not exists public.answers (
  id             bigserial primary key,
  session_id     uuid not null references public.sessions(id) on delete cascade,
  participant_id uuid not null references public.participants(id) on delete cascade,
  qid            text not null,
  choice         int  not null check (choice between 0 and 3),
  correct        boolean not null,
  points         int  not null default 0,
  ms             int  not null default 0,   -- thời gian trả lời (mili giây)
  created_at     timestamptz not null default now(),
  unique (participant_id, qid)              -- mỗi học sinh chỉ một câu trả lời cho mỗi câu hỏi
);
create index if not exists answers_session on public.answers(session_id);

-- ---------- Tự tăng số phiên bản trạng thái ----------
create or replace function public.cl_touch() returns trigger language plpgsql as $$
begin new.rev := old.rev + 1; new.updated_at := now(); return new; end $$;
drop trigger if exists cl_touch on public.sessions;
create trigger cl_touch before update on public.sessions for each row execute function public.cl_touch();

create or replace function public.cl_touch_lecture() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists cl_touch_lecture on public.lectures;
create trigger cl_touch_lecture before update on public.lectures for each row execute function public.cl_touch_lecture();

-- ---------- Quyền (RLS): giáo viên chỉ thấy dữ liệu của mình; học sinh không đọc bảng trực tiếp ----------
alter table public.lectures          enable row level security;
alter table public.sessions          enable row level security;
alter table public.session_questions enable row level security;
alter table public.participants      enable row level security;
alter table public.answers           enable row level security;

drop policy if exists own_lectures on public.lectures;
create policy own_lectures on public.lectures for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists own_sessions on public.sessions;
create policy own_sessions on public.sessions for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists own_questions on public.session_questions;
create policy own_questions on public.session_questions for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id and s.owner = auth.uid()));
drop policy if exists own_participants on public.participants;
create policy own_participants on public.participants for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id and s.owner = auth.uid()));
drop policy if exists del_participants on public.participants;
create policy del_participants on public.participants for delete to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id and s.owner = auth.uid()));
drop policy if exists own_answers on public.answers;
create policy own_answers on public.answers for select to authenticated
  using (exists (select 1 from public.sessions s where s.id = session_id and s.owner = auth.uid()));

revoke all on public.session_questions, public.participants, public.answers from anon;
revoke all on public.lectures, public.sessions from anon;
-- Supabase đời mới không tự cấp quyền bảng: cấp rõ cho giáo viên đã đăng nhập (RLS ở trên vẫn giới hạn mỗi người chỉ thấy dữ liệu của mình)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.lectures, public.sessions to authenticated;
grant select on public.session_questions, public.answers to authenticated;
grant select, delete on public.participants to authenticated;

-- ---------- Hàm trợ giúp ----------
create or replace function public.cl_own(p_sid uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from sessions where id = p_sid and owner = auth.uid()) then
    raise exception 'Không có quyền điều khiển phiên này';
  end if;
end $$;

-- trạng thái công khai của phiên (gửi cho học sinh)
create or replace function public.cl_public(s public.sessions) returns jsonb
language sql stable as $$
  select jsonb_build_object(
    'id', s.id, 'title', s.title, 'code', s.join_code, 'status', s.status, 'rev', s.rev,
    'idx', s.current_slide, 'total', jsonb_array_length(s.items), 'slide', s.slide,
    'qid', s.active_question_id, 'qstatus', s.question_status, 'question', s.question,
    'reveal', s.reveal, 'mode', coalesce(s.settings->>'mode', 'live'), 'shuffle', coalesce((s.settings->>'shuffle')::boolean, false), 'now', (extract(epoch from now()) * 1000)::bigint)
$$;

-- phiên bản mã máy chủ (trang web kiểm tra trước khi dùng tính năng mới)
create or replace function public.cl_version() returns int language sql immutable as $$ select 5 $$;

-- ---------- Giáo viên ----------
create or replace function public.cl_create_session(p_lecture uuid, p_title text, p_items jsonb, p_questions jsonb, p_settings jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid; q jsonb; i int := 0;
begin
  if auth.uid() is null then raise exception 'Cần đăng nhập'; end if;
  loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from sessions where join_code = v_code and status <> 'ended');
  end loop;
  insert into sessions(owner, lecture_id, title, join_code, items, settings)
    values (auth.uid(), p_lecture, coalesce(p_title, ''), v_code, coalesce(p_items, '[]'), coalesce(p_settings, '{}'))
    returning id into v_id;
  for q in select * from jsonb_array_elements(coalesce(p_questions, '[]')) loop
    insert into session_questions(session_id, qid, body, answer, points, time_limit, ord)
      values (v_id, q->>'id', jsonb_build_object('q', q->'q', 'o', q->'o', 'why', q->'why', 'img', coalesce(q->'img', '""')),
              (q->>'a')::int, coalesce((q->>'points')::int, 10), coalesce((q->>'time')::int, 0), i);
    i := i + 1;
  end loop;
  return jsonb_build_object('id', v_id, 'join_code', v_code);
end $$;

-- chuyển slide, tạm dừng / tiếp tục, đổi tuỳ chọn
create or replace function public.cl_update(p_sid uuid, p_patch jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions; v_old text;
begin
  perform cl_own(p_sid);
  select status into v_old from sessions where id = p_sid;
  update sessions set
    status        = case when status = 'ended' then status
                         when p_patch ? 'status' and p_patch->>'status' in ('lobby','live','paused') then p_patch->>'status'
                         else status end,
    current_slide = coalesce((p_patch->>'idx')::int, current_slide),
    slide         = coalesce(p_patch->'slide', slide),
    settings      = case when p_patch ? 'settings' then settings || (p_patch->'settings') else settings end,
    question_status = case when p_patch ? 'clearQuestion' and question_status <> 'open' then 'none' else question_status end,
    active_question_id = case when p_patch ? 'clearQuestion' and question_status <> 'open' then null else active_question_id end,
    question      = case when p_patch ? 'clearQuestion' and question_status <> 'open' then null else question end,
    reveal        = case when p_patch ? 'clearQuestion' and question_status <> 'open' then null else reveal end
  where id = p_sid returning * into s;
  if s.settings->>'mode' = 'self' and s.status = 'live' then
    update session_questions set opened_at = coalesce(opened_at, now()) where session_id = p_sid and opened_at is null;
    if v_old = 'paused' then update participants set self_at = now() where session_id = p_sid and self_at is not null; end if;
  end if;
  return cl_public(s);
end $$;

-- thêm câu hỏi trong lúc dạy (ví dụ câu đố lấy từ bài giảng zoom)
create or replace function public.cl_add_question(p_sid uuid, p_q jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform cl_own(p_sid);
  insert into session_questions(session_id, qid, body, answer, points, time_limit, ord)
    values (p_sid, p_q->>'id', jsonb_build_object('q', p_q->'q', 'o', p_q->'o', 'why', p_q->'why', 'img', coalesce(p_q->'img', '""')),
            (p_q->>'a')::int, coalesce((p_q->>'points')::int, 10), coalesce((p_q->>'time')::int, 0),
            (select coalesce(max(ord), 0) + 1 from session_questions where session_id = p_sid))
  on conflict (session_id, qid) do update set body = excluded.body, answer = excluded.answer,
    points = excluded.points, time_limit = excluded.time_limit
    where session_questions.opened_at is null;
end $$;

create or replace function public.cl_open_question(p_sid uuid, p_qid text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v session_questions; s sessions;
begin
  perform cl_own(p_sid);
  select * into s from sessions where id = p_sid;
  if s.status = 'ended' then raise exception 'Phiên đã kết thúc'; end if;
  if s.question_status = 'open' and s.active_question_id is distinct from p_qid then
    update session_questions set closed_at = now() where session_id = p_sid and qid = s.active_question_id;
  end if;
  update session_questions set
      opened_at = now(),
      closes_at = case when time_limit > 0 then now() + make_interval(secs => time_limit) end,
      closed_at = null
    where session_id = p_sid and qid = p_qid returning * into v;
  if v.qid is null then raise exception 'Không tìm thấy câu hỏi'; end if;
  update sessions set active_question_id = p_qid, question_status = 'open', reveal = null,
    question = jsonb_build_object('id', v.qid, 'q', v.body->'q', 'o', v.body->'o', 'img', coalesce(v.body->'img', '""'), 'points', v.points,
      'time', v.time_limit, 'opened_at', (extract(epoch from now()) * 1000)::bigint,
      'closes_at', case when v.closes_at is null then null else (extract(epoch from v.closes_at) * 1000)::bigint end)
    where id = p_sid returning * into s;
  return cl_public(s);
end $$;

create or replace function public.cl_close_question(p_sid uuid, p_reveal boolean, p_stats boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions;
begin
  perform cl_own(p_sid);
  select * into s from sessions where id = p_sid;
  if s.active_question_id is not null and s.question_status = 'open' then
    update session_questions set closed_at = now() where session_id = p_sid and qid = s.active_question_id;
    update sessions set question_status = 'closed' where id = p_sid;
  end if;
  return cl_reveal(p_sid, p_reveal, p_stats);
end $$;

create or replace function public.cl_reveal(p_sid uuid, p_answer boolean, p_stats boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions; v session_questions; r jsonb := null;
begin
  perform cl_own(p_sid);
  select * into s from sessions where id = p_sid;
  if s.active_question_id is not null and (p_answer or p_stats) then
    select * into v from session_questions where session_id = p_sid and qid = s.active_question_id;
    r := jsonb_build_object('qid', v.qid);
    if p_answer then r := r || jsonb_build_object('a', v.answer, 'why', v.body->'why'); end if;
    if p_stats then
      r := r || jsonb_build_object('stats', (select jsonb_build_array(
        count(*) filter (where choice = 0), count(*) filter (where choice = 1),
        count(*) filter (where choice = 2), count(*) filter (where choice = 3))
        from answers where session_id = p_sid and qid = v.qid));
    end if;
  end if;
  update sessions set reveal = r where id = p_sid returning * into s;
  return cl_public(s);
end $$;

create or replace function public.cl_end(p_sid uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions;
begin
  perform cl_own(p_sid);
  update session_questions set closed_at = coalesce(closed_at, now()) where session_id = p_sid and opened_at is not null;
  update sessions set status = 'ended', ended_at = now(),
    question_status = case when question_status = 'open' then 'closed' else question_status end
    where id = p_sid returning * into s;
  return cl_public(s);
end $$;

-- ---------- Học sinh (không cần tài khoản) ----------
drop function if exists public.cl_join(text, text, uuid);
drop function if exists public.cl_join(text, text, text, uuid);
create or replace function public.cl_join(p_code text, p_name text, p_lop text, p_token uuid, p_pet text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
declare s sessions; p participants; v_name text := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  v_lop text := upper(left(regexp_replace(coalesce(p_lop, ''), '\s+', '', 'g'), 20));
  v_pet text := left(regexp_replace(coalesce(p_pet, ''), '[^a-z0-9_]', '', 'g'), 20);
begin
  select * into s from sessions where join_code = btrim(p_code) and status <> 'ended' order by created_at desc limit 1;
  if s.id is null then raise exception 'Không tìm thấy phòng với mã này'; end if;
  if p_token is not null then
    select * into p from participants where token = p_token and session_id = s.id;
    if p.id is not null then
      update participants set last_seen = now() where id = p.id;
      return jsonb_build_object('session_id', s.id, 'participant_id', p.id, 'token', p.token, 'name', p.name, 'lop', p.lop, 'pet', p.pet, 'code', s.join_code);
    end if;
  end if;
  if length(v_name) < 1 or length(v_name) > 60 then raise exception 'Tên không hợp lệ'; end if;
  select * into p from participants where session_id = s.id and lower(name) = lower(v_name);
  if p.id is not null then
    if p.last_seen > now() - interval '45 seconds' then
      raise exception 'Tên này đang có trong phòng. Em thêm lớp hoặc mã học sinh vào sau tên nhé';
    end if;
    update participants set last_seen = now(), lop = case when v_lop <> '' then v_lop else lop end, pet = case when pet = '' then v_pet else pet end where id = p.id returning * into p;   -- vào lại từ máy khác
  else
    if (select count(*) from participants where session_id = s.id) >= 300 then raise exception 'Phòng đã đầy'; end if;
    insert into participants(session_id, name, lop, pet) values (s.id, v_name, v_lop, v_pet) returning * into p;
  end if;
  return jsonb_build_object('session_id', s.id, 'participant_id', p.id, 'token', p.token, 'name', p.name, 'lop', p.lop, 'pet', p.pet, 'code', s.join_code);
end $$;

create or replace function public.cl_state(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants; s sessions; mine jsonb; v_nq int; v_nc int;
begin
  update participants set last_seen = now() where token = p_token returning * into p;
  if p.id is null then raise exception 'Em chưa vào phòng'; end if;
  select * into s from sessions where id = p.session_id;
  select coalesce(jsonb_object_agg(qid, choice), '{}') into mine from answers where participant_id = p.id;
  -- tiến hoá: số câu hỏi của phiên và số câu đúng ở các câu đã đóng (câu đang mở chưa tính để không lộ đúng / sai)
  select count(*) into v_nq from session_questions where session_id = s.id;
  v_nq := greatest(v_nq, (select count(*) from jsonb_array_elements(s.items) x where x->>'type' = 'quiz'));
  select count(*) into v_nc from answers a join session_questions q on q.session_id = a.session_id and q.qid = a.qid
    where a.participant_id = p.id and a.correct and q.closed_at is not null;
  return cl_public(s) || jsonb_build_object('nq', v_nq, 'me', jsonb_build_object('id', p.id, 'name', p.name, 'lop', p.lop, 'pet', p.pet, 'answers', mine, 'nc', v_nc))
    || case when s.status = 'lobby' then jsonb_build_object('people', (select coalesce(jsonb_agg(jsonb_build_object('n', x.name, 'p', x.pet, 'm', x.id = p.id) order by x.joined_at), '[]')
         from participants x where x.session_id = s.id)) else '{}'::jsonb end;   -- khu vườn chờ: tên + bạn đồng hành của cả phòng
end $$;

create or replace function public.cl_answer(p_token uuid, p_qid text, p_choice int, p_client_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants; s sessions; v session_questions; v_ms int; v_ok boolean; v_pts int; v_lim int; n int;
begin
  select * into p from participants where token = p_token;
  if p.id is null then return jsonb_build_object('ok', false, 'reason', 'Em chưa vào phòng'); end if;
  if p_choice is null or p_choice not between 0 and 3 then return jsonb_build_object('ok', false, 'reason', 'Đáp án không hợp lệ'); end if;
  select * into s from sessions where id = p.session_id;
  if s.settings->>'mode' = 'self' then return jsonb_build_object('ok', false, 'reason', 'Phòng đang ở chế độ tự chơi'); end if;
  select * into v from session_questions where session_id = s.id and qid = p_qid;
  if v.qid is null or v.opened_at is null then return jsonb_build_object('ok', false, 'reason', 'Câu hỏi chưa mở'); end if;
  if exists (select 1 from answers where participant_id = p.id and qid = p_qid) then
    return jsonb_build_object('ok', true, 'already', true);
  end if;
  v_ms := greatest(0, (extract(epoch from (now() - v.opened_at)) * 1000)::int);
  -- mạng chập chờn: chấp nhận câu gửi lại muộn tối đa 20 giây nếu máy học sinh đã chọn trước khi hết giờ
  if p_client_ms is not null and p_client_ms >= 0 then v_ms := least(v_ms, p_client_ms + 2000); end if;
  if s.status = 'ended' and (s.ended_at is null or now() > s.ended_at + interval '20 seconds') then
    return jsonb_build_object('ok', false, 'reason', 'Phiên đã kết thúc');
  end if;
  if v.time_limit > 0 and v_ms > v.time_limit * 1000 + 1500 then
    return jsonb_build_object('ok', false, 'reason', 'Hết giờ');
  end if;
  if v.closed_at is not null then
    -- câu đã đóng: chỉ nhận câu gửi lại trong 20 giây, khi máy học sinh đã chọn trước lúc đóng
    if now() > v.closed_at + interval '20 seconds' or p_client_ms is null
       or v_ms > (extract(epoch from (v.closed_at - v.opened_at)) * 1000)::int + 1500 then
      return jsonb_build_object('ok', false, 'reason', 'Câu hỏi đã đóng');
    end if;
  end if;
  v_ok := (p_choice = v.answer);
  v_pts := 0;
  if v_ok then
    v_pts := v.points;
    if coalesce((s.settings->>'speed')::boolean, false) then
      v_lim := case when v.time_limit > 0 then v.time_limit * 1000 else 30000 end;
      v_pts := round(v.points * (1 - 0.5 * least(1.0, v_ms::numeric / v_lim)));
    end if;
  end if;
  insert into answers(session_id, participant_id, qid, choice, correct, points, ms)
    values (s.id, p.id, p_qid, p_choice, v_ok, v_pts, v_ms)
    on conflict (participant_id, qid) do nothing;
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'already', n = 0);
end $$;

-- ---------- Học sinh tự chơi: mỗi em tự đi từng câu, máy chủ chấm ngay ----------
-- lấy câu hiện tại của em (bắt đầu tính giờ khi câu hiện ra)
create or replace function public.cl_self(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants; s sessions; v session_questions; n int; nc int; na int; r jsonb;
begin
  update participants set last_seen = now() where token = p_token returning * into p;
  if p.id is null then raise exception 'Em chưa vào phòng'; end if;
  select * into s from sessions where id = p.session_id;
  select count(*) into n from session_questions where session_id = s.id;
  if s.status = 'live' then
    loop   -- bỏ qua câu đã trả lời (khi gửi lại do mạng chập chờn)
      exit when p.self_idx >= n;
      select * into v from session_questions where session_id = s.id order by ord, qid offset p.self_idx limit 1;
      exit when not exists (select 1 from answers where participant_id = p.id and qid = v.qid);
      update participants set self_idx = self_idx + 1, self_qid = null, self_at = null where id = p.id returning * into p;
    end loop;
  end if;
  select count(*) filter (where correct), count(*) into nc, na from answers where participant_id = p.id;
  r := jsonb_build_object('status', s.status, 'idx', p.self_idx, 'total', n, 'nc', nc, 'na', na, 'now', (extract(epoch from now()) * 1000)::bigint);
  if s.status = 'live' and p.self_idx < n then
    if p.self_qid is distinct from v.qid or p.self_at is null then
      update participants set self_qid = v.qid, self_at = now() where id = p.id returning * into p;
    end if;
    r := r || jsonb_build_object('question', jsonb_build_object('id', v.qid, 'q', v.body->'q', 'o', v.body->'o', 'img', coalesce(v.body->'img', '""'), 'points', v.points, 'time', v.time_limit,
      'started_at', (extract(epoch from p.self_at) * 1000)::bigint,
      'closes_at', case when v.time_limit > 0 then (extract(epoch from p.self_at + make_interval(secs => v.time_limit)) * 1000)::bigint end));
  end if;
  return r;
end $$;

-- trả lời câu hiện tại (p_choice null = hết giờ); trả về đúng / sai và đáp án đúng
create or replace function public.cl_self_answer(p_token uuid, p_qid text, p_choice int, p_client_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants; s sessions; v session_questions; a answers; v_ms int; v_ok boolean := false; v_pts int := 0; v_lim int; v_to boolean := false; v_show boolean; r jsonb;
begin
  select * into p from participants where token = p_token for update;
  if p.id is null then return jsonb_build_object('ok', false, 'reason', 'Em chưa vào phòng'); end if;
  select * into s from sessions where id = p.session_id;
  select * into v from session_questions where session_id = s.id and qid = p_qid;
  if v.qid is null then return jsonb_build_object('ok', false, 'reason', 'Không tìm thấy câu hỏi'); end if;
  v_show := coalesce((s.settings->>'showAnswer')::boolean, true);
  select * into a from answers where participant_id = p.id and qid = p_qid;
  if a.id is not null then   -- gửi lại: trả kết quả đã ghi
    if p.self_qid = p_qid then update participants set self_idx = self_idx + 1, self_qid = null, self_at = null where id = p.id; end if;
    r := jsonb_build_object('ok', true, 'already', true, 'correct', a.correct, 'points', a.points, 'choice', a.choice);
    if v_show then r := r || jsonb_build_object('a', v.answer, 'why', v.body->'why'); end if;
    return r;
  end if;
  if p.self_qid is distinct from p_qid then return jsonb_build_object('ok', false, 'stale', true, 'reason', 'Câu hỏi đã qua'); end if;
  if s.status <> 'live' then
    return jsonb_build_object('ok', false, 'reason', case when s.status = 'paused' then 'Cô đang tạm dừng' else 'Phiên chưa bắt đầu hoặc đã kết thúc' end);
  end if;
  v_ms := greatest(0, (extract(epoch from (now() - p.self_at)) * 1000)::int);
  if p_client_ms is not null and p_client_ms >= 0 then v_ms := least(v_ms, p_client_ms + 2000); end if;
  if p_choice is null or (v.time_limit > 0 and v_ms > v.time_limit * 1000 + 2500) then v_to := true;
  elsif p_choice not between 0 and 3 then return jsonb_build_object('ok', false, 'reason', 'Đáp án không hợp lệ');
  else
    v_ok := (p_choice = v.answer);
    if v_ok then
      v_pts := v.points;
      if coalesce((s.settings->>'speed')::boolean, false) then
        v_lim := case when v.time_limit > 0 then v.time_limit * 1000 else 30000 end;
        v_pts := round(v.points * (1 - 0.5 * least(1.0, v_ms::numeric / v_lim)));
      end if;
    end if;
    insert into answers(session_id, participant_id, qid, choice, correct, points, ms)
      values (s.id, p.id, p_qid, p_choice, v_ok, v_pts, v_ms) on conflict (participant_id, qid) do nothing;
  end if;
  update participants set self_idx = self_idx + 1, self_qid = null, self_at = null where id = p.id;
  r := jsonb_build_object('ok', true, 'timeout', v_to, 'correct', v_ok, 'points', v_pts, 'choice', case when v_to then null else p_choice end);
  if v_show then r := r || jsonb_build_object('a', v.answer, 'why', v.body->'why'); end if;
  return r;
end $$;

create or replace function public.cl_my_result(p_token uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants; s sessions; r jsonb; v_rank int; v_n int; v_total int;
begin
  select * into p from participants where token = p_token;
  if p.id is null then raise exception 'Em chưa vào phòng'; end if;
  select * into s from sessions where id = p.session_id;
  if s.status <> 'ended' then raise exception 'Phiên chưa kết thúc'; end if;
  select coalesce(sum(points), 0) into v_total from answers where participant_id = p.id;
  with t as (select pp.id, coalesce(sum(a.points), 0) tot from participants pp left join answers a on a.participant_id = pp.id
             where pp.session_id = s.id group by pp.id)
  select count(*) filter (where tot > v_total) + 1, count(*) into v_rank, v_n from t;
  select coalesce(jsonb_agg(jsonb_build_object('qid', q.qid, 'q', q.body->'q', 'o', q.body->'o', 'a', q.answer,
           'choice', a.choice, 'correct', coalesce(a.correct, false), 'points', coalesce(a.points, 0), 'max', q.points)
           order by q.ord), '[]')
    into r
    from session_questions q left join answers a on a.qid = q.qid and a.participant_id = p.id
    where q.session_id = s.id and q.opened_at is not null;
  return jsonb_build_object('name', p.name, 'lop', p.lop, 'title', s.title, 'total', v_total, 'rank', v_rank, 'of', v_n, 'details', r, 'survey', p.sv_at is not null);
end $$;

-- học sinh gửi phiếu khảo sát cuối giờ (gửi lại thì ghi đè)
create or replace function public.cl_survey(p_token uuid, p_fun int, p_smooth int, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p participants;
begin
  select * into p from participants where token = p_token;
  if p.id is null then raise exception 'Em chưa vào phòng'; end if;
  update participants set
    sv_fun = case when p_fun between 1 and 4 then p_fun end,
    sv_smooth = case when p_smooth between 1 and 4 then p_smooth end,
    sv_note = nullif(left(btrim(coalesce(p_note, '')), 1000), ''),
    sv_at = now()
  where id = p.id;
  return jsonb_build_object('ok', true);
end $$;

-- ai được gọi hàm nào
revoke execute on function public.cl_create_session(uuid, text, jsonb, jsonb, jsonb), public.cl_add_question(uuid, jsonb), public.cl_update(uuid, jsonb),
  public.cl_open_question(uuid, text), public.cl_close_question(uuid, boolean, boolean), public.cl_reveal(uuid, boolean, boolean),
  public.cl_end(uuid), public.cl_own(uuid) from public, anon;
grant execute on function public.cl_create_session(uuid, text, jsonb, jsonb, jsonb), public.cl_add_question(uuid, jsonb), public.cl_update(uuid, jsonb),
  public.cl_open_question(uuid, text), public.cl_close_question(uuid, boolean, boolean), public.cl_reveal(uuid, boolean, boolean),
  public.cl_end(uuid) to authenticated;
grant execute on function public.cl_join(text, text, text, uuid, text), public.cl_state(uuid), public.cl_answer(uuid, text, int, int),
  public.cl_my_result(uuid), public.cl_self(uuid), public.cl_self_answer(uuid, text, int, int), public.cl_survey(uuid, int, int, text), public.cl_version() to anon, authenticated;

-- ---------- Thời gian thực: giáo viên nhận ngay học sinh vào phòng / gửi đáp án ----------
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.answers; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.participants; exception when duplicate_object then null; end;
  end if;
end $$;

-- ---------- Kho tệp slide PDF ----------
do $$ begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public) values ('slides', 'slides', true) on conflict (id) do nothing;
    drop policy if exists cl_slides_upload on storage.objects;
    create policy cl_slides_upload on storage.objects for insert to authenticated
      with check (bucket_id = 'slides' and (storage.foldername(name))[1] = auth.uid()::text);
    drop policy if exists cl_slides_delete on storage.objects;
    create policy cl_slides_delete on storage.objects for delete to authenticated
      using (bucket_id = 'slides' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;
