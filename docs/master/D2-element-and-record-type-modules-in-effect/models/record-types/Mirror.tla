---- MODULE Mirror ----
\* The shared mirror lifecycle of these schema-generated kinds: pay-deduction, withholding-statement.
\* Written from their transitions blocks, one row per move. who: system (the connection's report from the outside system
\* of record). No person, code or agent in the box moves one of these records, so there is no draft and no act to narrow,
\* and one config checks it.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "pending", who |-> "system"],
    [e |-> "accept", from |-> "pending", to |-> "accepted", who |-> "system"],
    [e |-> "refuse", from |-> "pending", to |-> "refused", who |-> "system"],
    [e |-> "appeal", from |-> "refused", to |-> "pending", who |-> "system"],
    [e |-> "end", from |-> "accepted", to |-> "ended", who |-> "system"],
    [e |-> "end", from |-> "refused", to |-> "ended", who |-> "system"],
    [e |-> "end", from |-> "pending", to |-> "ended", who |-> "system"]
  >>
Absorbing == {"ended"}
VARIABLES status, by, held
INSTANCE Acts
====
