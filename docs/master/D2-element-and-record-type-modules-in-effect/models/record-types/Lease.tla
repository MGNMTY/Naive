---- MODULE Lease ----
\* The lifecycle of the `lease` kind, one row per move of its transitions block
\* (packages/naive/src/records/lease.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "propose", from |-> "absent", to |-> "proposed", who |-> "draft"],
    [e |-> "sign", from |-> "proposed", to |-> "active", who |-> "person"],
    [e |-> "give-notice", from |-> "active", to |-> "notice-given", who |-> "person"],
    [e |-> "withdraw-notice", from |-> "notice-given", to |-> "active", who |-> "person"],
    [e |-> "drop-proposed", from |-> "proposed", to |-> "ended", who |-> "draft"],
    [e |-> "end", from |-> "active", to |-> "ended", who |-> "person"],
    [e |-> "end", from |-> "notice-given", to |-> "ended", who |-> "person"]
  >>
Absorbing == {"ended"}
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
AgentNeverMoves == Who!AgentNeverMoves
LineIsNeverAhead == by = "two" => Two!LineIsNeverAhead
EveryMoveHasARow == by = "two" => Two!EveryMoveHasARow
AbsorbingStays == Two!AbsorbingStays
====
