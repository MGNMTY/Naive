-- What process 1.1.2, Survey market and determine customer needs and wants, keeps: who was asked, how, what they said and
-- which needs it shows. Each column is here because a question in ./questions.sql filters, links, counts or decides on it.
--
-- A record is written one way, by `change` in store/postgres/tables.sql, which keeps every version with who wrote it, and has
-- an AI's change wait for a person where the business says so. The tables here hold the newest version of each as columns, so
-- Postgres itself refuses a link to nothing. Nobody writes them by hand: `as_columns` does, in the same transaction.
-- Names, addresses and words somebody said are in tables of their own with no old versions, because they must be able to go.
-- It stands on store/postgres/connections.sql too, whose `call` rows say what really left.

create table contact (
  business text not null references business, id text not null check (id ~ '^p-[0-9]+$'), -- a code, never a name
  customer_type text not null, found_through text not null check (found_through in ('founder-knows-them', 'introduced', 'public-page', 'signed-up')),
  said_no_at timestamptz, -- they asked not to be contacted again
  n int not null, primary key (business, id)
);
-- Who a code stands for. Kept apart, so somebody who may read interviews still cannot read a name, an address or a number.
create table contact_detail (
  business text not null, contact text not null, kind text not null check (kind in ('name', 'email', 'phone', 'profile')), value text not null,
  person text not null default me() references person, via text default through(), at timestamptz not null default clock_timestamp(),
  primary key (business, contact, kind), foreign key (business, contact) references contact
);
create table outreach (
  business text not null, id text not null, contact text not null,
  channel text not null check (channel in ('email', 'phone', 'text', 'direct-message', 'in-person')),
  direction text not null check (direction in ('out', 'in')), purpose text not null check (purpose in ('invite', 'remind', 'reply', 'follow-up')),
  status text not null check (status in ('waiting-for-yes', 'sending', 'sent', 'maybe-sent', 'failed', 'cancelled', 'received', 'answered', 'no-answer')),
  happened_at timestamptz, answer text check (answer in ('yes', 'no', 'later')), 
  call uuid unique references call, -- the try that carried it, when a tool did; null when a person says they did it themselves
  reply_to text, message_ref text, -- for one that came in: what it answers, and where its words are, such as the mail's id at Gmail
  n int not null, primary key (business, id), foreign key (business, contact) references contact, foreign key (business, reply_to) references outreach, unique (business, message_ref),
  check (status in ('waiting-for-yes', 'cancelled') or happened_at is not null), check ((status = 'answered') = (answer is not null)), check ((status = 'received') <= (direction = 'in'))
);
-- Nobody is invited twice over one channel, whoever presses send and however often. A failed one may be tried again.
create unique index one_invitation on outreach (business, contact, channel) where direction = 'out' and purpose = 'invite' and status not in ('failed', 'cancelled');
create table interview (
  business text not null, id text not null, contact text not null, came_from text,
  status text not null check (status in ('booked', 'held', 'missed', 'cancelled')), held_by text not null check (held_by in ('video', 'phone', 'in-person', 'written')),
  starts_at timestamptz not null, minutes int check (minutes > 0),
  consent_at timestamptz, consent_words text, -- which wording they ticked: to be recorded, and to have what they said stored
  consent_method text check (consent_method in ('written', 'verbal-recorded', 'form', 'email')), consent_ended_at timestamptz,
  problem_first text,
  n int not null, primary key (business, id), foreign key (business, contact) references contact, foreign key (business, came_from) references outreach,
  check ((consent_at is null) = (consent_method is null) and (consent_at is null) = (consent_words is null)), check (consent_at <= starts_at)
);
create table need (
  business text not null, id text not null, wording text not null, kind text not null check (kind in ('need', 'want')),
  met_when text, narrower_than text, target boolean not null,
  n int not null, primary key (business, id), foreign key (business, narrower_than) references need, check (narrower_than <> id)
);
create unique index one_target on need (business) where target;
-- What one interview shows about one need.
create table interview_need (
  business text not null, id text not null check (id = interview || '/' || need), interview text not null, need text not null,
  unprompted boolean not null, ranked_first boolean not null, pays_for_workaround boolean not null,
  n int not null, primary key (business, id), foreign key (business, interview) references interview, foreign key (business, need) references need
);
create unique index one_first on interview_need (business, interview) where ranked_first;
-- What somebody said: the whole transcript, and under a need the words that show it.
create table said (
  business text not null, interview text not null, about text not null, words text not null check (words <> ''), -- about: 'transcript', or a need
  person text not null default me() references person, via text default through(), at timestamptz not null default clock_timestamp(),
  primary key (business, interview, about), foreign key (business, interview) references interview
);

-- Puts the newest version of a record in its table. A word the table has no column for is refused, never dropped in silence.
create function as_columns() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare v jsonb; cols text; odd text; hit int; broke text; more text;
  begin
    if tg_table_name = 'taken_back' then
      if new.n = (select max(n) from version x where x.business = new.business and x.type = new.type and x.id = new.id) then
        execute format('delete from %I where business = $1 and id = $2', new.type) using new.business, new.id; end if;
      return new;
    end if;
    select string_agg(k, ', ') into odd from json_object_keys(new.value) k where k in ('business', 'n') or not exists (select 1 from pg_attribute a where a.attrelid = new.type::regclass and a.attname = k and a.attnum > 0 and not a.attisdropped);
    if odd is not null then perform refuse('no-column', format('%s keeps no %s', new.type, odd)); end if;
    v := new.value::jsonb || jsonb_build_object('business', new.business, 'id', new.id, 'n', new.n);
    select string_agg(format('%1$I = x.%1$I', attname), ', ') into cols from pg_attribute where attrelid = new.type::regclass and attnum > 0 and not attisdropped and attname not in ('business', 'id');
    execute format('update %1$I t set %2$s from jsonb_populate_record(null::%1$I, $1) x where t.business = x.business and t.id = x.id', new.type, cols) using v;
    get diagnostics hit = row_count;
    if hit = 0 then execute format('insert into %1$I select * from jsonb_populate_record(null::%1$I, $1)', new.type) using v; end if;
    return new;
  exception
    when unique_violation then
      get stacked diagnostics broke = constraint_name;
      perform refuse('already-there', format('%s %s: %s', new.type, new.id, case broke when 'one_invitation' then 'this person was already invited this way' when 'one_target' then 'another need is already the target'
        when 'one_first' then 'this interview already puts another need first' when 'outreach_business_message_ref_key' then 'this message is already kept' else broke end));
    when foreign_key_violation then
      get stacked diagnostics more = pg_exception_detail;
      perform refuse('no-record', format('%s %s names something that is not kept here, or is still named by something: %s', new.type, new.id, more));
  end
$$;
create trigger as_columns after insert on version for each row when (new.type in ('contact', 'outreach', 'interview', 'need', 'interview_need')) execute function as_columns();
create trigger as_columns after insert on taken_back for each row when (new.type in ('contact', 'outreach', 'interview', 'need', 'interview_need')) execute function as_columns();
-- Writes a few words of a record's newest version, when a rule here follows from something else. Always the version first and
-- the row after it, as `change` does, so the two never wait for each other.
create function amend(kind text, rid text, words jsonb) returns void language plpgsql security definer set search_path = public, pg_temp as $$
  declare v version;
  begin
    for tries in 1..5 loop
      select * into v from version x where x.business = here() and x.type = kind and x.id = rid order by x.n desc limit 1;
      begin
        perform keep(kind, rid, v.n + 1, (v.value::jsonb || words)::json, null, v.approved, false, null, null);
        return;
      exception when unique_violation then if tries = 5 then raise; end if;
      end;
    end loop;
  end
$$;
-- Somebody who said no is not contacted again, even when the no arrives in the same moment as the next message.
create function still_welcome() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare no timestamptz;
  begin
    select said_no_at into no from contact where business = new.business and id = new.contact for share;
    if new.direction = 'out' and no is not null and new.status in ('waiting-for-yes', 'sending', 'sent') and (tg_op = 'INSERT' or old.call is null) then perform refuse('said-no', format('%s asked on %s not to be contacted again', new.contact, no::date)); end if;
    return new;
  end
$$;
create trigger welcome before insert or update on outreach for each row execute function still_welcome();
-- What a tool did is known from its `call` and from nothing else, so nobody writes it here. An AI may not say a message left;
-- a person may, for one they sent themselves.
create function truly_sent() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if current_setting('naive.calling', true) = sealed('calling ' || new.id) then return new; end if;
    if new.call is distinct from (case when tg_op = 'UPDATE' then old.call end) then perform refuse('from-the-tool', 'only the tool''s own call is linked here'); end if;
    if new.call is not null and (new.status, new.happened_at, new.contact, new.channel) is distinct from (old.status, old.happened_at, old.contact, old.channel) and not (old.status in ('sent', 'answered') and new.status in ('answered', 'no-answer')) then
      perform refuse('from-the-tool', format('whether %s left is known from its call, and not written by hand', new.id)); end if;
    if new.call is null and new.direction = 'out' and through() is not null and new.status in ('sending', 'sent', 'maybe-sent') then
      perform refuse('from-the-tool', format('%s may not say that %s was sent', through(), new.id)); end if;
    return new;
  end
$$;
create trigger truly before insert or update on outreach for each row execute function truly_sent();
-- A mail leaves only for an outreach row whose person may still be written to. This runs inside call_begin, before anything leaves.
create function call_has_outreach() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  declare o outreach; no timestamptz; oid text := regexp_replace(new.key, '/send$', '');
  begin
    if new.job <> 'mail-send' then return new; end if;
    if tg_op = 'UPDATE' and new.state = old.state then return new; end if;
    select * into o from outreach where business = new.business and id = oid;
    if o.id is null or o.direction <> 'out' or o.channel <> 'email' then perform refuse('no-outreach', format('no email to a person is planned as %s', oid)); end if;
    if tg_op = 'INSERT' then
      select said_no_at into no from contact where business = o.business and id = o.contact for share;
      if no is not null then perform refuse('said-no', format('%s asked on %s not to be contacted again', o.contact, no::date)); end if;
      select * into o from outreach where business = new.business and id = oid;
      if o.status not in ('waiting-for-yes', 'failed') then perform refuse('already-sent', format('%s is %s', oid, o.status)); end if;
    end if;
    perform set_config('naive.calling', sealed('calling ' || oid), true);
    perform amend('outreach', oid, jsonb_build_object('call', new.call, 'happened_at', coalesce(new.ended, new.at),
      'status', case new.state when 'calling' then 'sending' when 'unclear' then 'maybe-sent' when 'done' then 'sent' else 'failed' end));
    perform set_config('naive.calling', '', true);
    return new;
  end
$$;
create trigger has_outreach after insert or update on call for each row execute function call_has_outreach();
-- The one address one planned email goes to, for the program that writes the draft. An AI asks for the mail, and never sees this.
create function address_for(oid text) returns text language plpgsql stable security definer set search_path = public, pg_temp as $$
  declare o outreach; no timestamptz; found_it text;
  begin
    select * into o from outreach where business = here() and id = oid and direction = 'out' and channel = 'email' and status in ('waiting-for-yes', 'failed');
    if not present() or o.id is null or not i_can('write', 'outreach') then perform refuse('no-outreach', format('no email to a person waits as %s', oid)); end if;
    select said_no_at into no from contact where business = o.business and id = o.contact;
    if no is not null then perform refuse('said-no', format('%s asked not to be contacted again', o.contact)); end if;
    select value into found_it from contact_detail where business = o.business and contact = o.contact and kind = 'email';
    if found_it is null then perform refuse('no-address', format('no email address is known for %s', o.contact)); end if;
    return found_it;
  end
$$;
-- A no, however it came, holds for every channel from that moment.
create function heed_the_no() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if new.direction = 'in' and new.answer = 'no' and exists (select 1 from contact where business = new.business and id = new.contact and said_no_at is null) then
      perform amend('contact', new.contact, jsonb_build_object('said_no_at', clock_timestamp())); end if;
    return new;
  end
$$;
create trigger heed after insert or update on outreach for each row execute function heed_the_no();
-- What still waited to go to them is off. What is already on its way ends as the tool says.
create function call_it_off() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    perform amend('outreach', o.id, '{"status": "cancelled"}') from outreach o where o.business = new.business and o.contact = new.id and o.direction = 'out' and o.status = 'waiting-for-yes';
    return new;
  end
$$;
create trigger call_off after update of said_no_at on contact for each row when (old.said_no_at is null and new.said_no_at is not null) execute function call_it_off();
-- What somebody said is kept only when they agreed to it before the talk began, and while that lasts. It is the business's
-- record: deleting a person takes out who they are, and leaves what was said (Torian, 2026-12-25).
create function with_consent() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if not exists (select 1 from interview i where i.business = new.business and i.id = new.interview and i.consent_at is not null and i.consent_ended_at is null) then
      perform refuse('no-consent', format('nobody agreed that the words of %s are kept', new.interview)); end if;
    if new.about <> 'transcript' and not exists (select 1 from interview_need x where x.business = new.business and x.interview = new.interview and x.need = new.about) then
      perform refuse('no-record', format('%s says nothing about %s', new.interview, new.about)); end if;
    return new;
  end
$$;
create trigger consent before insert or update on said for each row execute function with_consent();
do $do$ declare t text; begin
  foreach t in array array['contact', 'outreach', 'interview', 'need', 'interview_need', 'contact_detail', 'said'] loop
    execute format('alter table %I enable row level security', t);
    execute format('grant select on %I to naive_app', t);
    execute format('create policy reads on %I for select to naive_app using (business = here() and i_can(''read'', %L) %s)', t, t, case when t = 'contact_detail' then 'and through() is null' else '' end);
  end loop;
end $do$;
grant insert (business, contact, kind, value) on contact_detail to naive_app; -- an AI may add an address it found, and never read one
grant insert (business, interview, about, words) on said to naive_app;
create policy adds on contact_detail for insert to naive_app with check (business = here() and i_can('write', 'contact_detail'));
create policy adds on said for insert to naive_app with check (business = here() and i_can('write', 'said'));
-- Taking a person's details out when they ask. The code stays, so what the business learned still counts, and what is kept
-- of each address is a fingerprint sealed with this database's own secret: enough to refuse asking them again under a new code.
create table do_not_contact (business text not null references business, kind text not null, fingerprint text not null, at timestamptz not null default clock_timestamp(), primary key (business, kind, fingerprint));
create function fingerprint(kind text, address text) returns text language sql stable security definer set search_path = public, pg_temp as $$
  select encode(sha256(k || sha256(k || convert_to(kind || '|' || case when kind = 'phone' then regexp_replace(address, '[^0-9]', '', 'g') else lower(btrim(address)) end, 'UTF8'))), 'hex') from seal
$$;
create function forget(who_code text) returns int language plpgsql security definer set search_path = public, pg_temp as $$
  declare gone int;
  begin
    perform hold_still();
    if through() is not null or not i_can('write', 'contact_detail') then perform refuse('no-right', format('%s may not delete a person''s details', coalesce(through(), me()))); end if;
    if not exists (select 1 from contact where business = here() and id = who_code) then perform refuse('no-record', format('no contact %s', who_code)); end if;
    if exists (select 1 from contact where business = here() and id = who_code and said_no_at is null) then perform amend('contact', who_code, jsonb_build_object('said_no_at', clock_timestamp())); end if;
    insert into do_not_contact (business, kind, fingerprint) select business, kind, fingerprint(kind, value) from contact_detail where business = here() and contact = who_code and kind <> 'name' on conflict do nothing;
    delete from contact_detail where business = here() and contact = who_code;
    get diagnostics gone = row_count;
    return gone;
  end
$$;
create function not_forgotten() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
  begin
    if new.kind <> 'name' and exists (select 1 from do_not_contact d where d.business = new.business and d.kind = new.kind and d.fingerprint = fingerprint(new.kind, new.value)) then
      perform refuse('said-no', 'this person asked for their details to be deleted and not to be contacted again'); end if;
    return new;
  end
$$;
create trigger forgotten before insert or update on contact_detail for each row execute function not_forgotten();
alter table do_not_contact enable row level security;
revoke all on function fingerprint(text, text), forget(text), amend(text, text, jsonb), as_columns() from public;
revoke all on function address_for(text) from public;
grant execute on function forget(text), address_for(text) to naive_app;
