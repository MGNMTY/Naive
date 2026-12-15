---- MODULE Derive ----
\* Section 13: a derived record is a module that imports its sources. Sources are
\* written event-first on the timeline. D1 imports the sources S; D2 imports D1.
\* Each derived record is recomputed lazily on read and cached with the versions
\* of what it imports (its built_from). A crash loses caches, never the timeline.
\* KeyBySources = FALSE models a cache keyed by the record alone (the bug path).
EXTENDS Naturals
CONSTANTS S, MaxV, KeyBySources
NONE == [s \in S |-> MaxV + 1]          \* a cache that was never built
VARIABLES ver,     \* version of each source on the timeline
          b1,      \* source versions D1's cache was built from
          b2,      \* source versions D2's cache was built from (via D1)
          stale    \* the last read returned a value not built from the latest sources
vars == <<ver, b1, b2, stale>>

Init == ver = [s \in S |-> 0] /\ b1 = NONE /\ b2 = NONE /\ stale = FALSE

Write(s) == ver[s] < MaxV /\ ver' = [ver EXCEPT ![s] = @ + 1] /\ UNCHANGED <<b1, b2, stale>>

Fresh(b, upstream) == IF KeyBySources THEN b = upstream ELSE b # NONE

\* Reading D1: serve the cache when fresh, else recompute from the timeline.
ReadD1 == /\ b1' = IF Fresh(b1, ver) THEN b1 ELSE ver
          /\ stale' = (b1' # ver)
          /\ UNCHANGED <<ver, b2>>

\* Reading D2 reads D1 first (its import), then checks its own cache against D1.
ReadD2 == LET d1 == IF Fresh(b1, ver) THEN b1 ELSE ver
          IN /\ b1' = d1
             /\ b2' = IF Fresh(b2, d1) THEN b2 ELSE d1
             /\ stale' = (b2' # ver)
             /\ UNCHANGED ver

Crash == b1' = NONE /\ b2' = NONE /\ UNCHANGED <<ver, stale>>

Next == (\E s \in S : Write(s)) \/ ReadD1 \/ ReadD2 \/ Crash
Spec == Init /\ [][Next]_vars

\* What a read returns is built from the latest version of every source.
ReadIsCurrent == ~stale
\* A cache never claims a version the timeline does not have.
NeverAhead == \A s \in S : (b1 = NONE \/ b1[s] <= ver[s]) /\ (b2 = NONE \/ b2[s] <= ver[s])
====
