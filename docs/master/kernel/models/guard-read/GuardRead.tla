---- MODULE GuardRead ----
\* Two nodes. `start` moves node a from open to done, guarded: b, which a depends on, is open. `close` moves b from open to done.
\* Two writers, each judged and then appended by compare and append. READS: the append names every node the judgment read; else only its own node.
EXTENDS Naturals, Sequences
CONSTANT READS
VARIABLES log, pc, seen
vars == <<log, pc, seen>>
Writers == {"wa", "wb"}
Node == [wa |-> "a", wb |-> "b"]
Count(l, n) == Len(SelectSeq(l, LAMBDA x : x = n))
State(l, n) == IF Count(l, n) = 0 THEN "open" ELSE "done"
Legal(l, n) == State(l, n) = "open" /\ (n = "a" => State(l, "b") = "open")
Init == log = <<>> /\ pc = [w \in Writers |-> "idle"] /\ seen = [w \in Writers |-> [n \in {"a", "b"} |-> 0]]
Judge(w) == pc[w] = "idle" /\ UNCHANGED log
  /\ IF Legal(log, Node[w])
     THEN pc' = [pc EXCEPT ![w] = "admitted"] /\ seen' = [seen EXCEPT ![w] = [n \in {"a", "b"} |-> Count(log, n)]]
     ELSE pc' = [pc EXCEPT ![w] = "refused"] /\ UNCHANGED seen
Named(w) == IF READS /\ w = "wa" THEN {"a", "b"} ELSE {Node[w]}
Log(w) == pc[w] = "admitted" /\ UNCHANGED seen
  /\ IF \E n \in Named(w) : Count(log, n) # seen[w][n]
     THEN pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED log
     ELSE log' = Append(log, Node[w]) /\ pc' = [pc EXCEPT ![w] = "logged"]
Done == \A w \in Writers : pc[w] \in {"logged", "refused"} /\ UNCHANGED vars
Next == \E w \in Writers : Judge(w) \/ Log(w) \/ Done
Spec == Init /\ [][Next]_vars
\* Every line was legal where it landed.
LegalWhereItLands == \A i \in 1..Len(log) : Legal(SubSeq(log, 1, i - 1), log[i])
====
