---- MODULE FixedAsset ----
\* The lifecycle of the `fixed-asset` kind, one row per move of its transitions block
\* (packages/naive/src/records/fixed-asset.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "register", from |-> "absent", to |-> "in-use", who |-> "draft"],
    [e |-> "register-stored", from |-> "absent", to |-> "in-storage", who |-> "draft"],
    [e |-> "store", from |-> "in-use", to |-> "in-storage", who |-> "person"],
    [e |-> "store", from |-> "in-repair", to |-> "in-storage", who |-> "person"],
    [e |-> "send-for-repair", from |-> "in-use", to |-> "in-repair", who |-> "person"],
    [e |-> "send-for-repair", from |-> "in-storage", to |-> "in-repair", who |-> "person"],
    [e |-> "put-to-use", from |-> "in-storage", to |-> "in-use", who |-> "person"],
    [e |-> "put-to-use", from |-> "in-repair", to |-> "in-use", who |-> "person"],
    [e |-> "dispose", from |-> "in-use", to |-> "disposed", who |-> "person"],
    [e |-> "dispose", from |-> "in-storage", to |-> "disposed", who |-> "person"],
    [e |-> "dispose", from |-> "in-repair", to |-> "disposed", who |-> "person"]
  >>
Absorbing == {"disposed"}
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
