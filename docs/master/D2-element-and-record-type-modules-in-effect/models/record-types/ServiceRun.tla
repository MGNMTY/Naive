---- MODULE ServiceRun ----
\* The shared service-run lifecycle of the schema-generated kind service-run.
\* Written from its transitions block, one row per move. who: person, system (code), draft (an `anyone` event that
\* Naive's own code or a person writes; an agent's try is held).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "due", who |-> "draft"],
    [e |-> "finish", from |-> "due", to |-> "done", who |-> "draft"],
    [e |-> "miss", from |-> "due", to |-> "missed", who |-> "draft"],
    [e |-> "interrupt", from |-> "due", to |-> "interrupted", who |-> "draft"],
    [e |-> "finish", from |-> "interrupted", to |-> "done", who |-> "draft"],
    [e |-> "miss", from |-> "interrupted", to |-> "missed", who |-> "draft"]
  >>
Absorbing == {"done", "missed"}
VARIABLES status, by, held
INSTANCE Acts
\* A run recorded as done is never turned into a missed one, nor a missed one into a done one.
OutcomeStays == [][(status \in {"done", "missed"}) => (status' = status)]_vars
====
