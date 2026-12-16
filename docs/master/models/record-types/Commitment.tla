---- MODULE Commitment ----
\* The shared commitment lifecycle of these schema-generated kinds: quote, sales-order.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "draft", who |-> "draft"],
    [e |-> "issue", from |-> "draft", to |-> "issued", who |-> "person"],
    [e |-> "settle", from |-> "issued", to |-> "settled", who |-> "system"],
    [e |-> "dispute", from |-> "issued", to |-> "disputed", who |-> "act"],
    [e |-> "settle", from |-> "disputed", to |-> "settled", who |-> "system"],
    [e |-> "void", from |-> "issued", to |-> "void", who |-> "person"],
    [e |-> "void", from |-> "disputed", to |-> "void", who |-> "person"],
    [e |-> "void-draft", from |-> "draft", to |-> "void", who |-> "draft"]
  >>
Absorbing == {"settled", "void"}
VARIABLES status, by, held
INSTANCE Acts
====
