---- MODULE ActionEffects ----
\* What one action sets off: three causes start a program, one check covers their union,
\* and a document's completion fires once.
EXTENDS Naturals
CONSTANTS Procs, Shape, UnionCheck, Bound, Sections, OncePerCompletion
VARIABLES installed, pending, runs, filled, assembled
vars == <<installed, pending, runs, filled, assembled>>

\* a listens for nothing; b listens for a's record; c is asked for a record b misses;
\* in the cross shape a had computed from c's record, so c's write makes a stale and a re-runs
Listens == {<<"a", "b">>}
Requests == {<<"b", "c">>}
Stale == IF Shape = "cross" THEN {<<"c", "a">>} ELSE {}
All == Listens \cup Requests \cup Stale

Step(R, E) == R \cup {<<x, z>> \in Procs \X Procs : \E y \in Procs : <<x, y>> \in R /\ <<y, z>> \in E}
Closure(E) == Step(Step(Step(E, E), E), E)
Acyclic(E) == \A p \in Procs : <<p, p>> \notin Closure(E)
\* the design checks the union; the bug checks each cause on its own
Passes == IF UnionCheck THEN Acyclic(All)
          ELSE Acyclic(Listens) /\ Acyclic(Requests) /\ Acyclic(Stale)

Complete(f) == Sections \subseteq f

Init == /\ installed = (IF Passes THEN All ELSE {})
        /\ pending = {} /\ runs = 0 /\ filled = {} /\ assembled = 0

\* an outside action starts one program
Outside(p) == /\ runs = 0 /\ pending = {}
              /\ pending' = {p} /\ UNCHANGED <<installed, runs, filled, assembled>>

\* a program runs, writes its record, fills its section, and starts what its write sets off
RunP(p) == /\ p \in pending /\ runs < Bound + 1
           /\ runs' = runs + 1
           /\ pending' = (pending \ {p}) \cup {q \in Procs : <<p, q>> \in installed}
           /\ filled' = filled \cup ({p} \cap Sections)
           /\ assembled' = IF Complete(filled') /\ (~OncePerCompletion \/ ~Complete(filled))
                           THEN assembled + 1 ELSE assembled
           /\ UNCHANGED installed

Quiet == /\ pending = {} /\ runs > 0 /\ UNCHANGED vars

Spec == Init /\ [][\E p \in Procs : Outside(p) \/ RunP(p) \/ Quiet]_vars
RunsBounded == runs <= Bound
AssembledOnce == assembled <= 1
AssembledMeansComplete == assembled > 0 => Complete(filled)
====
