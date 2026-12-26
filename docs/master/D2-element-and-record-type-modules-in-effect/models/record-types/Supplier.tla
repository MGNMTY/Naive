---- MODULE Supplier ----
\* The lifecycle of the `supplier` kind, one row per move of its transitions block
\* (packages/naive/src/records/supplier.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "add", from |-> "absent", to |-> "candidate", who |-> "draft"],
    [e |-> "approve", from |-> "candidate", to |-> "approved", who |-> "person"],
    [e |-> "approve", from |-> "conditional", to |-> "approved", who |-> "person"],
    [e |-> "approve-with-findings", from |-> "candidate", to |-> "conditional", who |-> "person"],
    [e |-> "approve-with-findings", from |-> "approved", to |-> "conditional", who |-> "person"],
    [e |-> "suspend", from |-> "approved", to |-> "suspended", who |-> "person"],
    [e |-> "suspend", from |-> "conditional", to |-> "suspended", who |-> "person"],
    [e |-> "reinstate", from |-> "suspended", to |-> "approved", who |-> "person"],
    [e |-> "reinstate-with-findings", from |-> "suspended", to |-> "conditional", who |-> "person"],
    [e |-> "retire", from |-> "candidate", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "approved", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "conditional", to |-> "retired", who |-> "person"],
    [e |-> "retire", from |-> "suspended", to |-> "retired", who |-> "person"]
  >>
Absorbing == {"retired"}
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
