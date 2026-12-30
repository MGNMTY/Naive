---- MODULE Improvement ----
\* The shared improvement lifecycle of these schema-generated kinds: process-improvement.
\* Written from their transitions blocks, one row per move. who: person, draft (code or a person, and an agent's try is
\* held: a first draft, a measuring, a putting back). EE-346 names the states.
EXTENDS Naturals, Sequences
CONSTANT Narrowed
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "proposed", who |-> "draft"],
    [e |-> "apply", from |-> "proposed", to |-> "applied", who |-> "person"],
    [e |-> "measure", from |-> "applied", to |-> "measured", who |-> "draft"],
    [e |-> "measure", from |-> "measured", to |-> "measured", who |-> "draft"],
    [e |-> "keep", from |-> "measured", to |-> "kept", who |-> "person"],
    [e |-> "revert", from |-> "applied", to |-> "reverted", who |-> "draft"],
    [e |-> "revert", from |-> "measured", to |-> "reverted", who |-> "draft"]
  >>
Absorbing == {"kept", "reverted"}
VARIABLES status, by, held
INSTANCE Acts
\* Nothing is kept unless it was measured first.
KeptWasMeasured == [][(status' = "kept") => (status \in {"measured", "kept"})]_vars
====
