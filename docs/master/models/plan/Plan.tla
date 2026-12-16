---- MODULE Plan ----
\* Lifecycle of the versions of one plan (one class, one scope), e.g. the product roadmap.
\* A version is drafted, proposed, committed by a person, and superseded when a later version is committed.
\* Flags turn off one rule each, to show the bug it prevents.
EXTENDS Naturals
CONSTANTS Versions, SupersedeOnCommit, PersonOnly, PinItems
VARIABLES state, committedBy, itemsOk, used
vars == <<state, committedBy, itemsOk, used>>

States == {"none", "draft", "proposed", "committed", "superseded", "withdrawn"}

Init == /\ state = [v \in Versions |-> "none"]
        /\ committedBy = [v \in Versions |-> "nobody"]
        /\ itemsOk = [v \in Versions |-> TRUE]
        /\ used = FALSE

Draft(v) == /\ state[v] = "none"
            /\ state' = [state EXCEPT ![v] = "draft"]
            /\ UNCHANGED <<committedBy, itemsOk, used>>

Propose(v) == /\ state[v] = "draft"
              /\ state' = [state EXCEPT ![v] = "proposed"]
              /\ UNCHANGED <<committedBy, itemsOk, used>>

Withdraw(v) == /\ state[v] \in {"draft", "proposed"}
               /\ state' = [state EXCEPT ![v] = "withdrawn"]
               /\ UNCHANGED <<committedBy, itemsOk, used>>

\* An item the plan places (initiative, project, feature) is retired under a proposed version.
ItemRetired(v) == /\ state[v] = "proposed"
                  /\ itemsOk[v]
                  /\ itemsOk' = [itemsOk EXCEPT ![v] = FALSE]
                  /\ UNCHANGED <<state, committedBy, used>>

Commit(v, who) ==
  /\ state[v] = "proposed"
  /\ (PersonOnly => who = "person")
  /\ (PinItems => itemsOk[v])
  /\ state' = [w \in Versions |->
        IF w = v THEN "committed"
        ELSE IF SupersedeOnCommit /\ state[w] = "committed" THEN "superseded"
        ELSE state[w]]
  /\ committedBy' = [committedBy EXCEPT ![v] = who]
  /\ UNCHANGED <<itemsOk, used>>

\* Something reads the plan as a control (which project starts next).
Read == /\ \E v \in Versions : state[v] = "committed"
        /\ used' = TRUE
        /\ UNCHANGED <<state, committedBy, itemsOk>>

Next == \/ \E v \in Versions : Draft(v) \/ Propose(v) \/ Withdraw(v) \/ ItemRetired(v)
        \/ \E v \in Versions, who \in {"person", "agent"} : Commit(v, who)
        \/ Read
        \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

TypeOK == state \in [Versions -> States]
\* At most one version is in force: the control is never ambiguous.
OneInForce == \A v, w \in Versions : (state[v] = "committed" /\ state[w] = "committed") => v = w
\* Only a person commits the business to a plan.
PersonCommits == \A v \in Versions : state[v] \in {"committed", "superseded"} => committedBy[v] = "person"
\* A version in force never places an item that no longer exists.
NoDanglingItems == \A v \in Versions : state[v] = "committed" => itemsOk[v]
====
