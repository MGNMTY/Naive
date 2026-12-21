---- MODULE TriggerCycle ----
\* Gap 3: record-state triggers form a graph; a static check refuses a cycle.
EXTENDS Naturals
CONSTANTS Procs, Shape, CheckOn, Bound
VARIABLES installed, pending, runs
vars == <<installed, pending, runs>>
\* Procs = {a, b, c}; Shape picks the trigger graph the element modules declare
Edges == IF Shape = "cycle" THEN {<<"a", "b">>, <<"b", "c">>, <<"c", "a">>}
         ELSE {<<"a", "b">>, <<"b", "c">>}

Step(R) == R \cup {<<x, z>> \in Procs \X Procs : \E y \in Procs : <<x, y>> \in R /\ <<y, z>> \in Edges}
Closure == Step(Step(Step(Edges)))
Acyclic == \A p \in Procs : <<p, p>> \notin Closure

Init == /\ installed = (IF CheckOn /\ ~Acyclic THEN {} ELSE Edges)
        /\ pending = {} /\ runs = 0

\* an outside event (request or schedule) starts one process
Outside(p) == /\ runs = 0 /\ pending = {}
              /\ pending' = {p} /\ UNCHANGED <<installed, runs>>

\* a process runs, writes its record, and the write fires its triggers
RunP(p) == /\ p \in pending /\ runs < Bound + 1
           /\ runs' = runs + 1
           /\ pending' = (pending \ {p}) \cup {q \in Procs : <<p, q>> \in installed}
           /\ UNCHANGED installed

Quiet == /\ pending = {} /\ runs > 0 /\ UNCHANGED vars

Spec == Init /\ [][\E p \in Procs : Outside(p) \/ RunP(p) \/ Quiet]_vars
RunsBounded == runs <= Bound
====
