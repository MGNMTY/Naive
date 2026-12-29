---- MODULE Opening ----
\* The lifecycle of a job requisition: an opening that is approved, posted, and filled or closed, and that goes back to be
\* approved again when it changes. Written from its transitions block, one row per move.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "opened", who |-> "draft"],
    [e |-> "approve", from |-> "opened", to |-> "approved", who |-> "person"],
    [e |-> "post", from |-> "approved", to |-> "posted", who |-> "person"],
    [e |-> "revise", from |-> "approved", to |-> "opened", who |-> "person"],
    [e |-> "revise", from |-> "posted", to |-> "opened", who |-> "person"],
    [e |-> "fill", from |-> "approved", to |-> "filled", who |-> "person"],
    [e |-> "fill", from |-> "posted", to |-> "filled", who |-> "person"],
    [e |-> "close", from |-> "opened", to |-> "closed", who |-> "person"],
    [e |-> "close", from |-> "approved", to |-> "closed", who |-> "person"],
    [e |-> "close", from |-> "posted", to |-> "closed", who |-> "person"]
  >>
Absorbing == {"closed", "filled"}
VARIABLES status, by, held
INSTANCE Acts
====
