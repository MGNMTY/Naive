---- MODULE Occurrence ----
\* One occurrence of a meeting obligation ("each quarter, within 15 days after it ends").
EXTENDS Naturals
CONSTANTS SameKeyOnReschedule, RaiseOnMiss, AllowAgent, Deadline

VARIABLES occ, extra, day, counted, cause, proposer
vars == <<occ, extra, day, counted, cause, proposer>>

Init == occ = "due" /\ extra = "none" /\ day = 0 /\ counted = 0 /\ cause = FALSE /\ proposer = "-"
Who == IF AllowAgent THEN {"person","agent"} ELSE {"person"}

\* A person sends the solver's ranked slots (contacting the other side).
Propose(w) == /\ occ = "due" /\ occ' = "proposed" /\ proposer' = w /\ UNCHANGED <<extra, day, counted, cause>>
Book == /\ occ = "proposed" /\ occ' = "booked" /\ UNCHANGED <<extra, day, counted, cause, proposer>>
\* Rescheduling: the same occurrence goes back to proposed, or (bug) a new occurrence is made.
Reschedule == /\ occ = "booked"
              /\ IF SameKeyOnReschedule THEN occ' = "proposed" /\ UNCHANGED extra
                 ELSE extra' = "proposed" /\ UNCHANGED occ
              /\ UNCHANGED <<day, counted, cause, proposer>>
Hold == /\ occ = "booked" /\ occ' = "held" /\ counted' = counted + 1 /\ UNCHANGED <<extra, day, cause, proposer>>
HoldExtra == /\ extra = "proposed" /\ extra' = "held" /\ counted' = counted + 1 /\ UNCHANGED <<occ, day, cause, proposer>>
Tick == /\ day < Deadline /\ day' = day + 1 /\ UNCHANGED <<occ, extra, counted, cause, proposer>>
Miss == /\ day = Deadline /\ occ \in {"due","proposed","booked"} /\ occ' = "missed"
        /\ cause' = RaiseOnMiss /\ UNCHANGED <<extra, day, counted, proposer>>
Done == /\ occ \in {"held","missed"} /\ UNCHANGED vars

Next == Book \/ Reschedule \/ Hold \/ HoldExtra \/ Tick \/ Miss \/ Done \/ \E w \in Who : Propose(w)
Spec == Init /\ [][Next]_vars

CountsOnce == counted <= 1
MissIsSeen == occ = "missed" => cause
OnlyPersonProposes == proposer \in {"-","person"}
====
