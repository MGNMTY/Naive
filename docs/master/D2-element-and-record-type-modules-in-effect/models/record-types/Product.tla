---- MODULE Product ----
\* The lifecycle of the `product` kind, one row per move of its transitions block
\* (packages/naive/src/records/product.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "create", from |-> "absent", to |-> "discovery", who |-> "draft"],
    [e |-> "advance", from |-> "discovery", to |-> "validation", who |-> "person"],
    [e |-> "advance", from |-> "validation", to |-> "beachhead", who |-> "person"],
    [e |-> "advance", from |-> "beachhead", to |-> "scale", who |-> "person"],
    [e |-> "advance", from |-> "scale", to |-> "platform", who |-> "person"],
    [e |-> "recycle", from |-> "validation", to |-> "discovery", who |-> "person"],
    [e |-> "recycle", from |-> "beachhead", to |-> "validation", who |-> "person"],
    [e |-> "recycle", from |-> "scale", to |-> "beachhead", who |-> "person"],
    [e |-> "recycle", from |-> "platform", to |-> "scale", who |-> "person"]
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
AgentNeverMoves == Who!AgentNeverMoves
LineIsNeverAhead == by = "two" => Two!LineIsNeverAhead
EveryMoveHasARow == by = "two" => Two!EveryMoveHasARow
AbsorbingStays == Two!AbsorbingStays
====
