---- MODULE Build ----
\* A build's readiness on the graph machine: designed, passed, decided, ready.
\* CACHED = TRUE models readiness stored when it was last computed (the bug);
\* CACHED = FALSE models readiness derived from the records on every read (the design).
EXTENDS Naturals
CONSTANTS CACHED, MaxPaths
VARIABLES viewOnMain, viewChanged, paths, covered, openDecisions, stored, merged
vars == <<viewOnMain, viewChanged, paths, covered, openDecisions, stored, merged>>

Derived ==
  IF ~viewOnMain \/ viewChanged THEN "unplanned_or_designed_stale"
  ELSE IF paths > covered THEN "designed"
  ELSE IF openDecisions > 0 THEN "passed"
  ELSE "ready"

Readiness == IF CACHED THEN stored ELSE Derived

Init == viewOnMain = FALSE /\ viewChanged = FALSE /\ paths = 1 /\ covered = 0
        /\ openDecisions = 1 /\ stored = "unplanned_or_designed_stale" /\ merged = FALSE

ViewMerges     == ~merged /\ ~viewOnMain /\ viewOnMain' = TRUE /\ UNCHANGED <<viewChanged, paths, covered, openDecisions, stored, merged>>
FiveStepCovers == ~merged /\ covered < paths /\ covered' = paths /\ UNCHANGED <<viewOnMain, viewChanged, paths, openDecisions, stored, merged>>
PersonDecides  == ~merged /\ openDecisions > 0 /\ openDecisions' = openDecisions - 1 /\ UNCHANGED <<viewOnMain, viewChanged, paths, covered, stored, merged>>
PRTouchesNewPath == ~merged /\ paths < MaxPaths /\ paths' = paths + 1 /\ UNCHANGED <<viewOnMain, viewChanged, covered, openDecisions, stored, merged>>
ViewChanges    == ~merged /\ viewOnMain /\ ~viewChanged /\ viewChanged' = TRUE /\ UNCHANGED <<viewOnMain, paths, covered, openDecisions, stored, merged>>
ViewReverified == ~merged /\ viewChanged /\ viewChanged' = FALSE /\ covered' = 0 /\ UNCHANGED <<viewOnMain, paths, openDecisions, stored, merged>>
Recompute      == ~merged /\ stored' = Derived /\ UNCHANGED <<viewOnMain, viewChanged, paths, covered, openDecisions, merged>>
Merge          == ~merged /\ Readiness = "ready" /\ merged' = TRUE /\ UNCHANGED <<viewOnMain, viewChanged, paths, covered, openDecisions, stored>>
Done           == merged /\ UNCHANGED vars

Next == ViewMerges \/ FiveStepCovers \/ PersonDecides \/ PRTouchesNewPath \/ ViewChanges \/ ViewReverified \/ Recompute \/ Merge \/ Done

\* Rules: a merged build had its view on main and current, every path covered, no open decision.
MergedOnlyWhenReady == merged => (viewOnMain /\ ~viewChanged /\ covered >= paths /\ openDecisions = 0)
TypeOK == paths \in 1..MaxPaths /\ covered \in 0..MaxPaths
====
