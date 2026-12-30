---- MODULE Case ----
\* The shared case lifecycle of these schema-generated kinds: incident, ehs-event.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "open", who |-> "draft"],
    [e |-> "start", from |-> "open", to |-> "in-progress", who |-> "act"],
    [e |-> "resolve", from |-> "in-progress", to |-> "resolved", who |-> "act"],
    [e |-> "reopen", from |-> "resolved", to |-> "in-progress", who |-> "act"],
    [e |-> "close", from |-> "resolved", to |-> "closed", who |-> "person"],
    [e |-> "withdraw", from |-> "open", to |-> "withdrawn", who |-> "person"],
    [e |-> "withdraw", from |-> "in-progress", to |-> "withdrawn", who |-> "person"]
  >>
Absorbing == {"closed", "withdrawn"}
VARIABLES status, by, held
INSTANCE Acts
====
