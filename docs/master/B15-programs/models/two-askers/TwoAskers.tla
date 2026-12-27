---- MODULE TwoAskers ----
\* Several processes each ask a person about one field of one record, side by side. The person may answer them in any order.
\* A question shows the field as it stood when it was put (`seen`). `field` is what stands now, and 0 is what stood first.
EXTENDS Naturals, FiniteSets
CONSTANTS ReadsAgain,  \* an answer is judged by the field as it stands when the answer comes
          AsksAgain,   \* an answer to a question whose field changed meanwhile puts the question again
          Askers       \* 1..n
VARIABLES field, seen, st, puts, unseen, dropped
vars == <<field, seen, st, puts, unseen, dropped>>
Says == Askers

Init == /\ field = 0 /\ seen = [p \in Askers |-> 0] /\ st = [p \in Askers |-> "asking"]
        /\ puts = [p \in Askers |-> 1] /\ unseen = FALSE /\ dropped = FALSE

Done(p) == st' = [st EXCEPT ![p] = "done"]

\* The person says v to a question that shows what stands: it is written.
Writes(p, v) == /\ st[p] = "asking" /\ field = seen[p]
                /\ field' = v /\ Done(p) /\ UNCHANGED <<seen, puts, unseen, dropped>>
\* The person says v, and somebody else changed the field since the question was put.
Crossed(p, v) == /\ st[p] = "asking" /\ field # seen[p]
  /\ IF ~ReadsAgain THEN /\ field' = v /\ unseen' = (v # field) /\ Done(p) /\ UNCHANGED <<seen, puts, dropped>>
     ELSE IF v = field THEN Done(p) /\ UNCHANGED <<field, seen, puts, unseen, dropped>>
     ELSE IF AsksAgain THEN /\ seen' = [seen EXCEPT ![p] = field] /\ puts' = [puts EXCEPT ![p] = @ + 1] /\ UNCHANGED <<field, st, unseen, dropped>>
     ELSE dropped' = TRUE /\ Done(p) /\ UNCHANGED <<field, seen, puts, unseen>>
\* A no leaves the field as it stands.
SaysNo(p) == st[p] = "asking" /\ Done(p) /\ UNCHANGED <<field, seen, puts, unseen, dropped>>

Answer(p) == SaysNo(p) \/ \E v \in Says : Writes(p, v) \/ Crossed(p, v)
Next == \E p \in Askers : Answer(p)
Spec == Init /\ [][Next]_vars /\ \A p \in Askers : WF_vars(Answer(p))

\* Nothing a person said is written over by an answer to a question that did not show it.
NothingUnseen == ~unseen
\* Nothing a person said is dropped because somebody else answered first.
NoneDropped == ~dropped
\* A question is put once, and at most once more for each other process that asks.
Bounded == \A p \in Askers : puts[p] <= Cardinality(Askers)
Ends == <>(\A p \in Askers : st[p] = "done")
====
