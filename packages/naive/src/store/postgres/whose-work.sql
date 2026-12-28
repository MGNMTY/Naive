-- The skeleton: every write passes.
create function not_theirs(kind text, rid text, was jsonb, now jsonb, via text, task text) returns text language sql immutable as $$ select null::text $$;
