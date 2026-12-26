---- MODULE Obligation ----
\* The lifecycle of the `obligation` kind, one row per move of its transitions block
\* (packages/naive/src/records/obligation.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "record", from |-> "absent", to |-> "upcoming", who |-> "draft"],
    [e |-> "meet", from |-> "upcoming", to |-> "met", who |-> "person"],
    [e |-> "meet", from |-> "missed", to |-> "met", who |-> "person"],
    [e |-> "miss", from |-> "upcoming", to |-> "missed", who |-> "draft"],
    [e |-> "rule-out", from |-> "upcoming", to |-> "not-applicable", who |-> "person"],
    [e |-> "rule-out", from |-> "missed", to |-> "not-applicable", who |-> "person"],
    [e |-> "apply-again", from |-> "not-applicable", to |-> "upcoming", who |-> "person"],
    [e |-> "come-round", from |-> "met", to |-> "upcoming", who |-> "draft"]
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
