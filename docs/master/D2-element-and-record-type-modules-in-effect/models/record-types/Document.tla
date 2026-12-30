---- MODULE Document ----
\* The shared document lifecycle of these schema-generated kinds: customer-journey, market-study, marketing-plan, price-list, bill-of-materials, procurement-plan, venture-data-model, emergency-plan.
\* Written from their transitions blocks, one row per move. who: person, system (code), draft (an `anyone` event that
\* writes a draft), act (an `anyone` event that commits or records something).
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "draft", who |-> "draft"],
    [e |-> "submit", from |-> "draft", to |-> "in-review", who |-> "draft"],
    [e |-> "revise", from |-> "in-review", to |-> "draft", who |-> "draft"],
    [e |-> "approve", from |-> "in-review", to |-> "approved", who |-> "person"],
    [e |-> "supersede", from |-> "approved", to |-> "superseded", who |-> "person"],
    [e |-> "retire", from |-> "approved", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "draft", to |-> "retired", who |-> "person"]
  >>
Absorbing == {"retired", "superseded"}
VARIABLES status, by, held
INSTANCE Acts
====
