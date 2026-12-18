--------------------------- MODULE MechanismBinding ----------------------------
(* An element's mechanism slot names a role, never an actor (EE-411). A task's     *)
(* performer is worked out when the task starts: an actor whose holding of that    *)
(* role is held. The door checks the holding again when the act arrives, so an     *)
(* actor whose holding was suspended or ended mid-task cannot write. A decide act   *)
(* is admitted only from a person holder. The element contract view, "Mechanism:   *)
(* a role, bound to an actor by a holding". Bug configs turn one guard off each.   *)
EXTENDS Naturals

CONSTANTS Actors, Persons, NoDoorCheck, AnyHolderDecides

VARIABLES holding, task, performer, acts

vars == <<holding, task, performer, acts>>

Kinds == {"write", "decide"}

Init ==
  /\ holding = [a \in Actors |-> "held"]
  /\ task = [k \in Kinds |-> "waiting"]
  /\ performer = [k \in Kinds |-> "none"]
  /\ acts = {}

\* Human capital suspends, ends or restores a holding at any time (the operators view).
Suspend(a) ==
  /\ holding[a] = "held"
  /\ holding' = [holding EXCEPT ![a] = "suspended"]
  /\ UNCHANGED <<task, performer, acts>>

Restore(a) ==
  /\ holding[a] = "suspended"
  /\ holding' = [holding EXCEPT ![a] = "held"]
  /\ UNCHANGED <<task, performer, acts>>

\* A task starts: its performer is an actor holding the role now, worked out here.
Resolve(k, a) ==
  /\ task[k] = "waiting"
  /\ holding[a] = "held"
  /\ (k = "decide" => (a \in Persons \/ AnyHolderDecides))
  /\ task' = [task EXCEPT ![k] = "performing"]
  /\ performer' = [performer EXCEPT ![k] = a]
  /\ UNCHANGED <<holding, acts>>

\* The performer's act reaches the door, which checks the holding again.
Act(k) ==
  /\ task[k] = "performing"
  /\ LET a == performer[k] IN
     IF NoDoorCheck \/ (holding[a] = "held" /\ (k = "decide" => (a \in Persons \/ AnyHolderDecides)))
       THEN /\ task' = [task EXCEPT ![k] = "done"]
            /\ acts' = acts \cup {[kind |-> k, by |-> a, held |-> holding[a] = "held"]}
       ELSE /\ task' = [task EXCEPT ![k] = "waiting"]
            /\ acts' = acts
  /\ performer' = IF task'[k] = "waiting" THEN [performer EXCEPT ![k] = "none"] ELSE performer
  /\ UNCHANGED holding

\* Both tasks are done: the walk ends here.
Done ==
  /\ \A k \in Kinds : task[k] = "done"
  /\ UNCHANGED vars

Next ==
  \/ Done
  \/ \E a \in Actors : Suspend(a) \/ Restore(a)
  \/ \E k \in Kinds, a \in Actors : Resolve(k, a)
  \/ \E k \in Kinds : Act(k)

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ holding \in [Actors -> {"held", "suspended"}]
  /\ task \in [Kinds -> {"waiting", "performing", "done"}]
  /\ performer \in [Kinds -> {"none"} \cup Actors]

\* Every act the door admitted came from an actor whose holding was held when it arrived.
NoActWithoutHolding == \A x \in acts : x.held

\* Every decide act the door admitted came from a person.
OnlyAPersonDecides == \A x \in acts : x.kind = "decide" => x.by \in Persons
================================================================================
