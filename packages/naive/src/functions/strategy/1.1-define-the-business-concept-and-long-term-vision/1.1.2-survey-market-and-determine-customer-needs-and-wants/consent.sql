-- Whether a guest agreed, before a talk, that it is recorded and that the recording and the transcript are kept (docs/master, the channels view, Consent).
-- Loaded after ./tables.sql. Only the guest answers, with the secret of the link in their own invitation. The app, the
-- founder and the founder's AI can write no answer here: they have no right to the table, and no function that takes one.
--
--   no answer -> a yes or a no -> another answer, until the talk begins -> after that, only a no
--
-- An answer is never changed. The newest one counts, and a no in it ends what an earlier one agreed to.

-- The exact words a guest reads. The id is worked out from them, so an answer always leads back to what was read.
create table consent_wording (id text primary key check (id = encode(sha256(convert_to(says::text, 'UTF8')), 'hex')), says jsonb not null);
-- A person's yes to asking their guests with these words, and where the business's privacy policy is, which the page links to.
-- No link is made for a business before one.
create table wording_agreed (
  business text not null references business, wording text not null references consent_wording, person text not null references person,
  policy text not null check (policy ~ '^https://[^[:space:]]+$'), at timestamptz not null default clock_timestamp(), primary key (business, wording)
);
-- A link in an invitation. Only the hash of its secret is kept. It does not run out, because a guest may always say no.
create table consent_link (
  token_sha256 text primary key, business text not null, outreach text not null, wording text not null, person text not null references person, via text,
  at timestamptz not null default clock_timestamp(), foreign key (business, outreach) references outreach, foreign key (business, wording) references wording_agreed
);
create table consent (
  business text not null, outreach text not null, n int not null check (n > 0), agreed boolean not null,
  wording text not null references consent_wording, link text not null references consent_link, at timestamptz not null default clock_timestamp(),
  primary key (business, outreach, n), foreign key (business, outreach) references outreach
);
-- Where a recording is. The sound itself is at the tool that made it.
create table recording (
  business text not null, interview text not null, place text not null check (place <> ''),
  person text not null default me() references person, via text default through(), at timestamptz not null default clock_timestamp(),
  primary key (business, interview, place), foreign key (business, interview) references interview
);

-- Since when a guest has agreed, or nothing when they do not now.
create function consent_since(biz text, oid text) returns timestamptz language sql stable set search_path = public, pg_temp as $$
  select min(c.at) from consent c where c.business = biz and c.outreach = oid
    and c.n > (select coalesce(max(x.n), 0) from consent x where x.business = biz and x.outreach = oid and not x.agreed)
$$;
-- Refuses to keep something of a talk that its guest did not agree to before it began. A guest who changes their answer in
-- the same moment is waited for, so what is kept was agreed to when it was kept.
create function must_have_agreed(biz text, talk text, oid text, begins timestamptz) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare since timestamptz;
  begin
    perform 1 from outreach where business = biz and id = oid for share;
    since := consent_since(biz, oid);
    if since is null then perform refuse('no-consent', format('the guest of %s has not agreed that it is recorded and kept', talk)); end if;
    if since > begins then perform refuse('no-consent', format('the guest of %s agreed only after the talk began', talk)); end if;
  end
$$;
create function only_if_agreed() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare i interview; w jsonb := to_jsonb(new);
  begin
    if tg_op = 'UPDATE' and w - 'n' = to_jsonb(old) - 'n' then return new; end if;
    select * into i from interview x where x.business = new.business and x.id = new.interview;
    if i.id is null then return new; end if; -- its foreign key refuses it, in the words it has for that
    perform must_have_agreed(i.business, i.id, i.came_from, i.starts_at);
    if tg_table_name = 'said' and w ->> 'about' <> 'transcript' and not exists (select 1 from interview_need x where x.business = new.business and x.interview = new.interview and x.need = w ->> 'about') then
      perform refuse('no-record', format('%s says nothing about %s', new.interview, w ->> 'about')); end if;
    return new;
  end
$$;
create trigger agreed before insert or update on said for each row execute function only_if_agreed();
create trigger agreed before insert or update on recording for each row execute function only_if_agreed();
-- A talk belongs to an invitation of the same guest, so one guest's yes never covers another's talk.
create function of_its_guest() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if new.came_from is not null and not exists (select 1 from outreach o where o.business = new.business and o.id = new.came_from and o.contact = new.contact) then
      perform refuse('no-record', format('%s is not an invitation to %s', new.came_from, new.contact)); end if;
    return new;
  end
$$;
create trigger of_its_guest before insert or update on interview for each row execute function of_its_guest();

-- A person says that their business asks its guests with these words.
create function agree_wording(wid text, policy_at text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform hold_still();
    if through() is not null then perform refuse('person-only', format('only a person agrees the words a guest reads, and this connection is %s''s', through())); end if;
    if not i_can('approve', 'interview') then perform refuse('no-right', format('%s may not agree the words a guest reads', me())); end if;
    insert into wording_agreed (business, wording, person, policy) values (here(), wid, me(), policy_at) on conflict (business, wording) do update set policy = excluded.policy, person = excluded.person, at = excluded.at;
  exception when foreign_key_violation then perform refuse('no-record', 'there is no such wording');
    when check_violation or not_null_violation then perform refuse('no-policy', 'the address of the privacy policy must begin with https://');
  end
$$;
-- The secret of a link for one invitation, for the program that writes the mail. An AI asks for the mail and never sees this,
-- because whoever holds it answers as the guest.
create function consent_link(oid text) returns text language plpgsql security definer set search_path = public, pg_temp as $$
  declare secret text := encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text, 'UTF8')), 'hex'); wid text;
  begin
    perform hold_still();
    if not i_can('write', 'outreach') or not exists (select 1 from outreach where business = here() and id = oid and direction = 'out' and status <> 'cancelled') then perform refuse('no-outreach', format('no invitation waits as %s', oid)); end if;
    select wording into wid from wording_agreed where business = here() order by at desc limit 1;
    if wid is null then perform refuse('words-not-agreed', 'nobody in this business has agreed the words its guests read'); end if;
    insert into consent_link (token_sha256, business, outreach, wording, person, via) values (encode(sha256(convert_to(secret, 'UTF8')), 'hex'), here(), oid, wid, me(), through());
    return secret;
  end
$$;
-- What a guest sees: the words, whose talk it is, and their own answer. Nothing for a secret nobody made.
create function consent_look(secret text) returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('business', b.name, 'wording', w.id, 'says', w.says, 'policy', p.policy, 'starts', i.starts_at, 'began', coalesce(i.starts_at <= clock_timestamp(), false),
    'answer', (select jsonb_build_object('agreed', c.agreed, 'at', c.at) from consent c where c.business = l.business and c.outreach = l.outreach order by c.n desc limit 1))
  from consent_link l join business b on b.id = l.business join consent_wording w on w.id = l.wording join wording_agreed p on p.business = l.business and p.wording = l.wording
    left join interview i on i.business = l.business and i.came_from = l.outreach and i.status not in ('missed', 'cancelled')
  where l.token_sha256 = encode(sha256(convert_to(secret, 'UTF8')), 'hex')
$$;
-- The guest's answer. The same answer again changes nothing. Once the talk began, a yes may be taken back and never given.
create function consent_answer(secret text, yes boolean) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
  declare l consent_link; last consent;
  begin
    select * into l from consent_link where token_sha256 = encode(sha256(convert_to(secret, 'UTF8')), 'hex');
    if l.token_sha256 is null then perform refuse('nothing', 'This link does not lead to an invitation.'); end if;
    perform 1 from outreach where business = l.business and id = l.outreach for update;
    select * into last from consent where business = l.business and outreach = l.outreach order by n desc limit 1;
    if last.n is not null and last.agreed = yes then return consent_look(secret); end if;
    if yes
      and exists (select 1 from interview where business = l.business and came_from = l.outreach and status not in ('missed', 'cancelled') and starts_at <= clock_timestamp()) then
      perform refuse('too-late', 'The talk has begun, so you can no longer agree to it.'); end if;
    insert into consent (business, outreach, n, agreed, wording, link) values (l.business, l.outreach, coalesce(last.n, 0) + 1, yes, l.wording, l.token_sha256);
    return consent_look(secret);
  end
$$;

do $do$ declare t text; begin
  foreach t in array array['consent_wording', 'wording_agreed', 'consent_link', 'consent', 'recording'] loop execute format('alter table %I enable row level security', t); end loop;
end $do$;
create policy reads on consent_wording for select to naive_app using (present());
create policy reads on wording_agreed for select to naive_app using (business = here() and present());
create policy reads on consent for select to naive_app using (business = here() and i_can('read', 'interview'));
create policy reads on recording for select to naive_app using (business = here() and i_can('read', 'recording'));
create policy adds on recording for insert to naive_app with check (business = here() and i_can('write', 'recording'));
grant select on consent_wording, wording_agreed, consent, recording to naive_app;
grant insert (business, interview, place) on recording to naive_app;
revoke all on function consent_since(text, text), must_have_agreed(text, text, text, timestamptz), only_if_agreed(), of_its_guest(), agree_wording(text, text), consent_link(text), consent_look(text), consent_answer(text, boolean) from public;
grant execute on function consent_since(text, text), agree_wording(text, text), consent_link(text) to naive_app;
-- The page's server alone answers for a guest, and only for one whose secret it was given.
grant execute on function consent_look(text), consent_answer(text, boolean) to naive_page;
