-- The skeleton: every write passes.
create function not_as_given(kind text, rid text, was jsonb, now jsonb) returns text language sql immutable as $$ select null::text $$;
create function held_already(kind text, rid text, now jsonb) returns text language sql immutable as $$ select null::text $$;
