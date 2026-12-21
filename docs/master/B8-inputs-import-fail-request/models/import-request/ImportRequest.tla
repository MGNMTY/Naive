---- MODULE ImportRequest ----
(* An element imports a record. Missing -> a RecordMissing failure raises one
   request node to the record's owner. The owner produces only when every
   requirement exists (prereq lock). A person-only record is produced only by a
   person (request goes to them as a decision card). A request whose
   requirements are missing raises requests for them (the blocker chain). *)
EXTENDS Naturals, FiniteSets
CONSTANTS Shape, Dedupe, AgentMayProducePerson, CheckLock
VARIABLES exists, reqCount, by, badReady
vars == <<exists, reqCount, by, badReady>>

\* "a" is a person-only record (values); "chain": c needs b needs a.
\* "cycle": b needs c and c needs b, which the static cycle check must refuse.
Records == {"a", "b", "c"}
PersonOnly == {"a"}
Deps == IF Shape = "chain"
        THEN [r \in Records |-> IF r = "a" THEN {} ELSE IF r = "b" THEN {"a"} ELSE {"b"}]
        ELSE [r \in Records |-> IF r = "a" THEN {} ELSE IF r = "b" THEN {"c"} ELSE {"b"}]

Ready(r) == \A d \in Deps[r] : exists[d]
Requested(r) == reqCount[r] > 0

Init == /\ exists = [r \in Records |-> FALSE]
        /\ reqCount = [r \in Records |-> 0]
        /\ by = [r \in Records |-> "none"]
        /\ badReady = FALSE

\* An element's import fails and raises a request (deduplicated by design).
Import(r) == /\ ~exists[r]
             /\ (IF Dedupe THEN ~Requested(r) ELSE reqCount[r] < 2)
             /\ reqCount' = [reqCount EXCEPT ![r] = @ + 1]
             /\ UNCHANGED <<exists, by, badReady>>

\* A waiting request follows its blocker chain: it requests each missing requirement.
Escalate(r, d) == /\ Requested(r) /\ ~exists[r]
                  /\ d \in Deps[r] /\ ~exists[d]
                  /\ (IF Dedupe THEN ~Requested(d) ELSE reqCount[d] < 2)
                  /\ reqCount' = [reqCount EXCEPT ![d] = @ + 1]
                  /\ UNCHANGED <<exists, by, badReady>>

Produce(r, actor) ==
  /\ Requested(r) /\ ~exists[r]
  /\ (IF CheckLock THEN Ready(r) ELSE TRUE)
  /\ (IF r \in PersonOnly /\ ~AgentMayProducePerson THEN actor = "person"
      ELSE IF r \in PersonOnly THEN TRUE ELSE actor = "agent")
  /\ exists' = [exists EXCEPT ![r] = TRUE]
  /\ by' = [by EXCEPT ![r] = actor]
  /\ badReady' = (badReady \/ ~Ready(r))
  /\ UNCHANGED reqCount

\* Every record is made: the run is over, and staying there is not a deadlock.
Done == (\A r \in Records : exists[r]) /\ UNCHANGED vars

Next == \/ \E r \in Records : Import(r)
        \/ \E r, d \in Records : Escalate(r, d)
        \/ \E r \in Records, a \in {"agent", "person"} : Produce(r, a)
        \/ Done

Spec == Init /\ [][Next]_vars
        /\ (\A r \in Records : WF_vars(\E a \in {"agent","person"} : Produce(r, a)))
        /\ (\A r2, d \in Records : WF_vars(Escalate(r2, d)))

OneRequest       == \A r \in Records : reqCount[r] <= 1
PersonOnlyPerson == \A r \in PersonOnly : exists[r] => by[r] = "person"
ProducedWhenReady == ~badReady
\* Every request is eventually met (needs requirements without a cycle).
RequestsMet == \A r \in Records : Requested(r) ~> exists[r]
====
