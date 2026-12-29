---- MODULE Mirror ----
\* The lifecycle of a record another system decides, which Naive only copies: benefit-enrollment, benefit-claim, pay-deduction and withholding-statement.
\* Written from their transitions blocks, one row per move. Every event is the connection's own. Narrowed FALSE is the bug:
\* the events left open to anyone, so a model could say that a claim was paid.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "pending", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "accept", from |-> "pending", to |-> "accepted", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "refuse", from |-> "pending", to |-> "refused", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "appeal", from |-> "refused", to |-> "pending", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "end", from |-> "accepted", to |-> "ended", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "end", from |-> "refused", to |-> "ended", who |-> IF Narrowed THEN "system" ELSE "draft"],
    [e |-> "end", from |-> "pending", to |-> "ended", who |-> IF Narrowed THEN "system" ELSE "draft"]
  >>
Absorbing == {"ended"}
VARIABLES status, by, held
INSTANCE Acts
====
