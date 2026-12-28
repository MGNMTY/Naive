-- The skeleton: every write passes.
create function not_as_registered(kind text, rid text, was jsonb, now jsonb, person boolean) returns text language sql immutable as $$ select null::text $$;
