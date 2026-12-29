---- MODULE Risk ----
\* The shared risk lifecycle of these schema-generated kinds: risk.
\* Written from their transitions blocks. who: person, system (code), draft (an event that writes a draft), act (an
\* event that commits or records something). Narrowed TRUE is the design and the schema: every act is a person's.
\* Narrowed FALSE is the code before, whose schema said `by: anyone` for these events.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "file", from |-> "absent", to |-> "open", who |-> "act"],
    [e |-> "start", from |-> "open", to |-> "treating", who |-> "act"],
    [e |-> "resolve", from |-> "open", to |-> "closed", who |-> "act"],
    [e |-> "resolve", from |-> "treating", to |-> "closed", who |-> "act"],
    [e |-> "reopen", from |-> "closed", to |-> "open", who |-> "act"]
  >>
Absorbing == {}
VARIABLES status, by, held
INSTANCE Acts
====
