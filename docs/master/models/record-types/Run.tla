---- MODULE Run ----
\* The shared run lifecycle of these schema-generated kinds: production-order, shipment, software-release.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "planned", who |-> "draft"],
    [e |-> "approve", from |-> "planned", to |-> "approved", who |-> "person"],
    [e |-> "start", from |-> "approved", to |-> "running", who |-> "act"],
    [e |-> "finish", from |-> "running", to |-> "completed", who |-> "system"],
    [e |-> "fail", from |-> "running", to |-> "failed", who |-> "system"],
    [e |-> "cancel", from |-> "planned", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel", from |-> "approved", to |-> "cancelled", who |-> "person"]
  >>
Absorbing == {"cancelled", "completed", "failed"}
VARIABLES status, by, held
INSTANCE Acts
====
