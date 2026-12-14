---------------------------- MODULE GateRun ----------------------------
\* The Validation gate for one initiative (PR #555 sections 7 and 8, folded onto the phase kind).
\* Readiness is derived, never stored: every goal record is live and none carries the synthetic cause.
\* A person sees readiness in the queue, then passes the gate. Events keep arriving meanwhile.
\* Recheck = TRUE: the phase kind's advance row asks readiness again at the write (the `fresh` and
\*   `goal-ready` guards read the goal-condition node through `depends`), under .naive/phase.lock.
\* Recheck = FALSE: the pass trusts what the person was shown. That is the bug path.
EXTENDS Naturals
CONSTANTS Records, Recheck
VARIABLES rec, shown, phase, passedOn
vars == <<rec, shown, phase, passedOn>>
Modes == {"missing", "live", "synthetic"}

Init == rec = [r \in Records |-> "missing"] /\ shown = "none" /\ phase = "validation" /\ passedOn = "none"
Ready(x) == \A r \in Records : x[r] = "live"

\* The owning process folds a live event into a record.
FoldLive(r) == /\ phase = "validation" /\ rec[r] = "missing"
               /\ rec' = [rec EXCEPT ![r] = "live"] /\ UNCHANGED <<shown, phase, passedOn>>
\* A synthetic event is folded in: the record is tainted from then on (one taint rule, section 3).
FoldSynthetic(r) == /\ phase = "validation" /\ rec[r] # "synthetic"
                    /\ rec' = [rec EXCEPT ![r] = "synthetic"] /\ UNCHANGED <<shown, phase, passedOn>>
\* The queue shows the gate decision with readiness as of now.
Show == /\ phase = "validation" /\ shown' = IF Ready(rec) THEN "ready" ELSE "not-ready"
        /\ UNCHANGED <<rec, phase, passedOn>>
\* The person passes the gate.
Pass == /\ phase = "validation" /\ shown = "ready"
        /\ IF Recheck THEN Ready(rec) ELSE TRUE
        /\ phase' = "beachhead" /\ passedOn' = rec /\ UNCHANGED <<rec, shown>>
\* The person passes and the recheck refuses: nothing moves, the queue shows readiness again.
Refused == /\ Recheck /\ phase = "validation" /\ shown = "ready" /\ ~Ready(rec)
           /\ shown' = "none" /\ UNCHANGED <<rec, phase, passedOn>>
Done == phase = "beachhead" /\ UNCHANGED vars

Next == Show \/ Pass \/ Refused \/ Done \/ \E r \in Records : FoldLive(r) \/ FoldSynthetic(r)

\* A gate passes only on live records.
NoPassOnSynthetic == phase = "beachhead" => \A r \in Records : passedOn[r] = "live"
=============================================================================
