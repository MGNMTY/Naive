---------------------------- MODULE WorkInstruction ----------------------------
(* A work instruction is the control on a step (IDEF0), a versioned configuration  *)
(* item (ISO 9001 7.5). A model may draft its words; only a person puts a version   *)
(* in force. A run pins the version in force when it starts, and every step of     *)
(* that run reads the pinned text, so a change never reaches a run mid-way.         *)
(* The programs view, part 11. Bug configs turn one guard off each.                 *)
EXTENDS Naturals, FiniteSets

CONSTANTS Versions, Runs, NoPin, AgentApproves

VARIABLES wi, approvedBy, run, pin, read

vars == <<wi, approvedBy, run, pin, read>>

Actors == {"person", "model"}

InForce == {v \in Versions : wi[v] = "inforce"}

Init ==
  /\ wi = [v \in Versions |-> "absent"]
  /\ approvedBy = [v \in Versions |-> "none"]
  /\ run = [r \in Runs |-> "idle"]
  /\ pin = [r \in Runs |-> 0]
  /\ read = [r \in Runs |-> {}]

\* Anyone, a model included, may draft the words of the next version.
Draft(v) ==
  /\ wi[v] = "absent"
  /\ \A u \in Versions : u < v => wi[u] # "absent"
  /\ wi' = [wi EXCEPT ![v] = "drafted"]
  /\ UNCHANGED <<approvedBy, run, pin, read>>

\* Putting a version in force is a person's act; the one in force before is superseded.
Approve(v, a) ==
  /\ wi[v] = "drafted"
  /\ (a = "person" \/ AgentApproves)
  /\ wi' = [u \in Versions |-> IF u = v THEN "inforce"
                               ELSE IF wi[u] = "inforce" THEN "superseded" ELSE wi[u]]
  /\ approvedBy' = [approvedBy EXCEPT ![v] = a]
  /\ UNCHANGED <<run, pin, read>>

\* A run starts on the version in force and pins it.
Start(r) ==
  /\ run[r] = "idle"
  /\ InForce # {}
  /\ run' = [run EXCEPT ![r] = "running"]
  /\ pin' = [pin EXCEPT ![r] = CHOOSE v \in InForce : TRUE]
  /\ UNCHANGED <<wi, approvedBy, read>>

\* A step reads the text it runs under: the pinned version, or (bug) the one in force now.
Step(r) ==
  /\ run[r] = "running"
  /\ LET v == IF NoPin THEN (IF InForce = {} THEN pin[r] ELSE CHOOSE u \in InForce : TRUE)
              ELSE pin[r]
     IN read' = [read EXCEPT ![r] = @ \cup {v}]
  /\ UNCHANGED <<wi, approvedBy, run, pin>>

Finish(r) ==
  /\ run[r] = "running"
  /\ run' = [run EXCEPT ![r] = "done"]
  /\ UNCHANGED <<wi, approvedBy, pin, read>>

\* Every run has finished and every version is drafted: the walk ends here.
Done ==
  /\ \A r \in Runs : run[r] = "done"
  /\ UNCHANGED vars

Next ==
  \/ Done
  \/ \E v \in Versions : Draft(v)
  \/ \E v \in Versions, a \in Actors : Approve(v, a)
  \/ \E r \in Runs : Start(r) \/ Step(r) \/ Finish(r)

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ wi \in [Versions -> {"absent", "drafted", "inforce", "superseded"}]
  /\ approvedBy \in [Versions -> {"none"} \cup Actors]
  /\ run \in [Runs -> {"idle", "running", "done"}]
  /\ pin \in [Runs -> {0} \cup Versions]
  /\ read \in [Runs -> SUBSET Versions]

\* Only a person puts a work instruction in force: a model writes words, never decides.
OnlyAPersonApproves ==
  \A v \in Versions : wi[v] \in {"inforce", "superseded"} => approvedBy[v] = "person"

\* Every step of one run reads one version of the instruction: the one it pinned.
OneTextPerRun ==
  \A r \in Runs : read[r] \subseteq {pin[r]}

\* At most one version is in force at a time.
OneInForce == Cardinality(InForce) <= 1
================================================================================
