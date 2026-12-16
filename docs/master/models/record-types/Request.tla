---- MODULE Request ----
\* The shared request lifecycle of these schema-generated kinds: requisition, change-request, service-request.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "draft", who |-> "draft"],
    [e |-> "submit", from |-> "draft", to |-> "submitted", who |-> "draft"],
    [e |-> "approve", from |-> "submitted", to |-> "approved", who |-> "person"],
    [e |-> "reject", from |-> "submitted", to |-> "rejected", who |-> "person"],
    [e |-> "fulfil", from |-> "approved", to |-> "fulfilled", who |-> "act"],
    [e |-> "cancel", from |-> "approved", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel-draft", from |-> "draft", to |-> "cancelled", who |-> "draft"]
  >>
Absorbing == {"cancelled", "fulfilled", "rejected"}
VARIABLES status, by, held
INSTANCE Acts
====
