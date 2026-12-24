---- MODULE FanOut ----
\* What one action may start at most, and who may write one record: the cap on fan-out and the
\* unordered writers check, over the programs as written.
EXTENDS Naturals, FiniteSets
CONSTANTS Shape, Cap, Count, Order
VARIABLES installed, state
vars == <<installed, state>>

Procs == {"a", "b", "c", "d"}

\* an outside action starts a. The shapes:
\*   chain    a's write starts b, b's starts c, c's starts d, and each writes a record type of its own
\*   fork     a's write starts b and c, which write one record type
\*   after    fork, and c is declared to run after b
\*   keys     fork, and b and c write different keys of the record
\*   creates  fork, and b and c each only make new records, so the record each writes is its own
\*   listens  a's write starts b and b's starts c, and all three write one record type
Starts(p) == CASE Shape = "chain" -> (CASE p = "a" -> {"b"} [] p = "b" -> {"c"} [] p = "c" -> {"d"} [] OTHER -> {})
               [] Shape = "listens" -> (CASE p = "a" -> {"b"} [] p = "b" -> {"c"} [] OTHER -> {})
               [] OTHER -> (IF p = "a" THEN {"b", "c"} ELSE {})
Keys(p) == CASE Shape = "chain" -> {<<p, "all">>}
             [] Shape = "listens" -> (IF p = "d" THEN {} ELSE {<<"x", "all">>})
             [] Shape = "keys" /\ p \in {"b", "c"} -> {<<"x", p>>}
             [] Shape = "creates" /\ p \in {"b", "c"} -> {<<<<"x", p>>, "all">>}
             [] p \in {"b", "c"} -> {<<"x", "all">>}
             [] OTHER -> {}
After(p) == IF Shape = "after" /\ p = "c" THEN {"b"} ELSE {}

\* The two checks. Count: transitive is the design, direct counts only what the action's own program starts.
Step(S) == S \cup UNION {Starts(p) : p \in S}
Reach(S) == Step(Step(Step(S)))
Counted == IF Count = "transitive" THEN Reach({"a"}) ELSE Step({"a"})
Ordered(p, q) == q \in Reach(Starts(p)) \/ p \in Reach(Starts(q)) \/ p \in After(q) \/ q \in After(p)
Races == {<<p, q>> \in Reach({"a"}) \X Reach({"a"}) : p # q /\ Keys(p) \cap Keys(q) # {} /\ ~Ordered(p, q)}
Passes == Cardinality(Counted) <= Cap /\ (Order => Races = {})

\* The run. A program starts what listens for its records when its run ends, and one declared to run after another
\* waits while that one is started or running.
Init == installed = Passes /\ state = [p \in Procs |-> "idle"]
Outside == /\ installed /\ state["a"] = "idle"
           /\ state' = [state EXCEPT !["a"] = "started"] /\ UNCHANGED installed
Begin(p) == /\ state[p] = "started" /\ \A q \in After(p) : state[q] \notin {"started", "running"}
            /\ state' = [state EXCEPT ![p] = "running"] /\ UNCHANGED installed
End(p) == /\ state[p] = "running"
          /\ state' = [q \in Procs |-> IF q = p THEN "done" ELSE IF q \in Starts(p) /\ state[q] = "idle" THEN "started" ELSE state[q]]
          /\ UNCHANGED installed
Quiet == /\ \/ ~installed
            \/ state["a"] = "done" /\ \A p \in Procs : state[p] \in {"idle", "done"}
         /\ UNCHANGED vars

Next == Outside \/ Quiet \/ \E p \in Procs : Begin(p) \/ End(p)
Spec == Init /\ [][Next]_vars
RunsCapped == Cardinality({p \in Procs : state[p] # "idle"}) <= Cap
OneWriter == \A p, q \in Procs : p # q /\ state[p] = "running" /\ state[q] = "running" => Keys(p) \cap Keys(q) = {}
OrdinaryPasses == Shape \in {"after", "keys", "creates", "listens"} => installed
====
