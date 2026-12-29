---- MODULE ProductPhase ----
\* The phase of one offering, the `product-phase` kind: the second transitions block of
\* packages/naive/src/records/product.schema.json, one row per move, and three for `create`, one for each who may fire
\* it. who: person, agent or system (Naive's own code), and act for a person's own move, which Narrowed FALSE opens to
\* everybody. Acts.tla holds who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "discovery", who |-> "person"],
    [e |-> "create", from |-> "absent", to |-> "discovery", who |-> "agent"],
    [e |-> "create", from |-> "absent", to |-> "discovery", who |-> "system"],
    [e |-> "advance", from |-> "discovery", to |-> "validation", who |-> "act"],
    [e |-> "advance", from |-> "validation", to |-> "beachhead", who |-> "act"],
    [e |-> "advance", from |-> "beachhead", to |-> "scale", who |-> "act"],
    [e |-> "advance", from |-> "scale", to |-> "platform", who |-> "act"],
    [e |-> "recycle", from |-> "validation", to |-> "discovery", who |-> "act"],
    [e |-> "recycle", from |-> "beachhead", to |-> "validation", who |-> "act"],
    [e |-> "recycle", from |-> "scale", to |-> "beachhead", who |-> "act"],
    [e |-> "recycle", from |-> "platform", to |-> "scale", who |-> "act"]
  >>
Absorbing == {}
VARIABLES status, by, held, line, pc, base, row, lock, crashed, stray
Who == INSTANCE Acts
Two == INSTANCE Write
\* The two models run side by side over one table, so each keeps its own steps: `by = "two"` marks the writers' run.
Init == \/ Who!Init /\ line = "absent" /\ pc = "none" /\ base = "none" /\ row = 0 /\ lock = "none" /\ crashed = FALSE /\ stray = FALSE
        \/ Two!Init /\ by = "two" /\ held = 0
Next == \/ by # "two" /\ Who!Next /\ UNCHANGED <<line, pc, base, row, lock, crashed, stray>>
        \/ by = "two" /\ Two!Next /\ UNCHANGED <<by, held>>
vars == <<status, by, held, line, pc, base, row, lock, crashed, stray>>
Spec == Init /\ [][Next]_vars
TypeOK == IF by = "two" THEN Two!TypeOK ELSE Who!TypeOK
PersonOnly == by # "two" => Who!PersonOnly
\* An agent and Naive's own code add an offering, which starts in Discovery. Only a person moves it from there, forward or back.
PersonMovesPhase == [][(by # "two" /\ status # "absent" /\ status' # status) => by' = "person"]_vars
LineIsNeverAhead == by = "two" => Two!LineIsNeverAhead
EveryMoveHasARow == by = "two" => Two!EveryMoveHasARow
AbsorbingStays == Two!AbsorbingStays
====
