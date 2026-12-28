---- MODULE PurchaseOrder ----
\* The lifecycle of the `purchase-order` kind, one row per move of its transitions block
\* (packages/naive/src/records/purchase-order.schema.json). who: person, or draft (Naive's own code or a person). Acts.tla holds
\* who may move it; Write.tla holds two writers at once and a writer that dies halfway.
EXTENDS Naturals, Sequences
CONSTANT Narrowed, Recheck, LogFirst
Rows == <<
    [e |-> "draft", from |-> "absent", to |-> "draft", who |-> "draft"],
    [e |-> "approve", from |-> "draft", to |-> "approved", who |-> "person"],
    [e |-> "send", from |-> "approved", to |-> "sent", who |-> "person"],
    [e |-> "confirm", from |-> "sent", to |-> "confirmed", who |-> "person"],
    [e |-> "receive", from |-> "sent", to |-> "received", who |-> "person"],
    [e |-> "receive", from |-> "confirmed", to |-> "received", who |-> "person"],
    [e |-> "close", from |-> "received", to |-> "closed", who |-> "person"],
    [e |-> "cancel-draft", from |-> "draft", to |-> "cancelled", who |-> "draft"],
    [e |-> "cancel", from |-> "approved", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel", from |-> "sent", to |-> "cancelled", who |-> "person"],
    [e |-> "cancel", from |-> "confirmed", to |-> "cancelled", who |-> "person"]
  >>
Absorbing == {"closed", "cancelled"}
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
