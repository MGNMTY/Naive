------------------------ MODULE SourceProjection ------------------------
\* A raw-source fact becomes a record field (PR #555 section 3, folded onto the one timeline).
\* EventFirst = TRUE: the source event is appended to the timeline first (an observation, never refused),
\*   then the projector folds it into the owning record. This is the fold design.
\* EventFirst = FALSE: effect/eventlog's own order, the handler (the record write) runs first and the journal
\*   entry is committed after it. A crash between the two is the bug path.
EXTENDS Naturals
CONSTANTS Keys, EventFirst
VARIABLES journal, folded, pend, gone
vars == <<journal, folded, pend, gone>>

Init == journal = {} /\ folded = [k \in Keys |-> 0] /\ pend = "none" /\ gone = {}

\* A fact is read from the source. The primary key (the source's own id) dedupes against the journal.
Read(k) == /\ pend = "none" /\ k \notin journal /\ k \notin gone
           /\ IF EventFirst
                THEN journal' = journal \cup {k} /\ UNCHANGED <<folded, pend>>
                ELSE folded' = [folded EXCEPT ![k] = @ + 1] /\ pend' = k /\ UNCHANGED journal
           /\ UNCHANGED gone
\* EventFirst only: the projector folds a logged event it has not folded yet.
Project(k) == /\ EventFirst /\ k \in journal /\ folded[k] = 0
              /\ folded' = [folded EXCEPT ![k] = 1] /\ UNCHANGED <<journal, pend, gone>>
\* Handler first only: the journal entry commits after the handler succeeded.
Commit == /\ pend # "none" /\ journal' = journal \cup {pend} /\ pend' = "none" /\ UNCHANGED <<folded, gone>>
\* The process dies. Whatever was in flight is lost.
Crash == /\ pend # "none" /\ pend' = "none" /\ UNCHANGED <<journal, folded, gone>>
\* The source no longer serves the fact (a sandbox reset, a revoked key, a deleted charge).
Vanish(k) == /\ k \notin gone /\ gone' = gone \cup {k} /\ UNCHANGED <<journal, folded, pend>>
Done == /\ pend = "none" /\ UNCHANGED vars

Next == Commit \/ Crash \/ Done \/ \E k \in Keys : Read(k) \/ Project(k) \/ Vanish(k)

InFlight == IF pend = "none" THEN {} ELSE {pend}
\* Every fact in a record traces to an event on the timeline.
TracesToEvent == \A k \in Keys : folded[k] > 0 => k \in journal \cup InFlight
\* A fact is folded into its record at most once.
FoldedOnce == \A k \in Keys : folded[k] <= 1
Bound == \A k \in Keys : folded[k] <= 2
=============================================================================
