---- MODULE Opportunity ----
\* The lifecycle of the `opportunity` kind, one row per move of its transitions block
\* (packages/naive/src/records/opportunity.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "capture", from |-> "absent", to |-> "lead", who |-> "draft"],
    [e |-> "qualify", from |-> "lead", to |-> "qualified", who |-> "draft"],
    [e |-> "offer", from |-> "qualified", to |-> "proposal", who |-> "person"],
    [e |-> "offer", from |-> "negotiation", to |-> "proposal", who |-> "person"],
    [e |-> "negotiate", from |-> "proposal", to |-> "negotiation", who |-> "person"],
    [e |-> "win", from |-> "proposal", to |-> "won", who |-> "person"],
    [e |-> "win", from |-> "negotiation", to |-> "won", who |-> "person"],
    [e |-> "lose", from |-> "lead", to |-> "lost", who |-> "person"],
    [e |-> "lose", from |-> "qualified", to |-> "lost", who |-> "person"],
    [e |-> "lose", from |-> "proposal", to |-> "lost", who |-> "person"],
    [e |-> "lose", from |-> "negotiation", to |-> "lost", who |-> "person"]
  >>
Absorbing == {"won", "lost"}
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
