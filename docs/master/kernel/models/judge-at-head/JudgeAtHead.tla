---- MODULE JudgeAtHead ----
\* Node a requires b, and b requires c. `start` moves a, guarded: nothing a reads is harmed. Harm reaches b from c by
\* propagation, so c moving changes what a's guard reads while b's own sequence stays where it was. `link` adds a new
\* requirement of a on c: a node the judgment could not name, because the edge was not there when it read.
\* RULE: "nodes" is expected by node (each node the guard read and the line's own). "head" is the model's last sequence.
EXTENDS Naturals, Sequences
CONSTANTS RULE, LINK
VARIABLES log, pc, seen
vars == <<log, pc, seen>>
Writers == {"wa", "wc"}
Does == [wa |-> "start", wc |-> IF LINK THEN "link" ELSE "break"]
Node == [wa |-> "a", wc |-> IF LINK THEN "rel" ELSE "c"]
Has(l, x) == \E i \in 1..Len(l) : l[i] = x
CDown(l) == LINK \/ Has(l, "break")
Reads(l) == {"b"} \cup (IF Has(l, "link") THEN {"c"} ELSE {})
Harmed(l, n) == CDown(l) /\ (n = "c" \/ (n = "b" /\ ~LINK))
Legal(l, x) == ~Has(l, x) /\ (x = "start" => \A n \in Reads(l) : ~Harmed(l, n))
SeqOf(l, n) == Len(SelectSeq(l, LAMBDA x : (x = "start" /\ n = "a") \/ (x = "break" /\ n = "c") \/ (x = "link" /\ n = "rel")))
Init == log = <<>> /\ pc = [w \in Writers |-> "idle"] /\ seen = [w \in Writers |-> <<>>]
Judge(w) == pc[w] = "idle" /\ UNCHANGED log
  /\ pc' = [pc EXCEPT ![w] = IF Legal(log, Does[w]) THEN "admitted" ELSE "refused"]
  /\ seen' = [seen EXCEPT ![w] = log]
Moved(w) == IF RULE = "head" THEN Len(log) # Len(seen[w])
  ELSE \E n \in Reads(seen[w]) \cup {Node[w]} : SeqOf(log, n) # SeqOf(seen[w], n)
Append1(w) == pc[w] = "admitted" /\ UNCHANGED seen
  /\ IF Moved(w) THEN pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED log
     ELSE log' = Append(log, Does[w]) /\ pc' = [pc EXCEPT ![w] = "logged"]
Done == \A w \in Writers : pc[w] \in {"logged", "refused"} /\ UNCHANGED vars
Next == (\E w \in Writers : Judge(w) \/ Append1(w)) \/ Done
Spec == Init /\ [][Next]_vars /\ \A w \in Writers : WF_vars(Judge(w) \/ Append1(w))
LegalWhereItLands == \A i \in 1..Len(log) : Legal(SubSeq(log, 1, i - 1), log[i])
Answered == <>(\A w \in Writers : pc[w] \in {"logged", "refused"})
====
