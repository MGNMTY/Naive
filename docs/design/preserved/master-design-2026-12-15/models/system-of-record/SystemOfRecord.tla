---- MODULE SystemOfRecord ----
\* One record type moving its system of record from an outside tool into Naive.
EXTENDS Naturals
CONSTANTS FreezeFirst, CheckDrained, AllowAgent, MaxPending

VARIABLES stage, pending, frozen, lost, movedBy
vars == <<stage, pending, frozen, lost, movedBy>>

Init == stage = "external" /\ pending = 0 /\ frozen = FALSE /\ lost = FALSE /\ movedBy = "-"

Who == IF AllowAgent THEN {"person","agent"} ELSE {"person"}

\* Someone writes in the outside tool (outside the box; nobody can stop it unless it is frozen).
ExtWrite == /\ stage # "retired" /\ ~frozen /\ pending < MaxPending
            /\ pending' = pending + 1
            /\ lost' = (lost \/ stage = "naive")   \* a write the old tool keeps after cutover is lost to Naive
            /\ UNCHANGED <<stage, frozen, movedBy>>
\* Naive pulls what changed (reads while external, syncs while synced or cutting over).
Pull == /\ stage \in {"external","synced","cutover"} /\ pending > 0 /\ pending' = 0
        /\ UNCHANGED <<stage, frozen, lost, movedBy>>
Link(w) == /\ stage = "external" /\ stage' = "synced" /\ movedBy' = w
           /\ UNCHANGED <<pending, frozen, lost>>
BeginCutover(w) == /\ stage = "synced" /\ stage' = "cutover" /\ frozen' = FreezeFirst /\ movedBy' = w
                   /\ UNCHANGED <<pending, lost>>
Complete(w) == /\ stage = "cutover" /\ (CheckDrained => pending = 0)
               /\ stage' = "naive" /\ lost' = (lost \/ pending > 0) /\ movedBy' = w
               /\ UNCHANGED <<pending, frozen>>
Revert(w) == /\ stage \in {"cutover","naive"} /\ stage' = "synced" /\ frozen' = FALSE /\ movedBy' = w
             /\ UNCHANGED <<pending, lost>>
Retire(w) == /\ stage = "naive" /\ stage' = "retired" /\ movedBy' = w /\ UNCHANGED <<pending, frozen, lost>>
Done == stage = "retired" /\ UNCHANGED vars

Next == ExtWrite \/ Pull \/ Done
        \/ \E w \in Who : Link(w) \/ BeginCutover(w) \/ Complete(w) \/ Revert(w) \/ Retire(w)
Spec == Init /\ [][Next]_vars

NoLostWrite == ~lost
OnlyPersonMoves == movedBy \in {"-","person"}
OneWriterInNaive == stage \in {"naive","retired"} => frozen
RetiredStays == [][stage = "retired" => stage' = "retired"]_vars
====
