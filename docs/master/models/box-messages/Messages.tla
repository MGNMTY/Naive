---- MODULE Messages ----
\* Messages between boxes (EE-389, request R1 of the authority view). Two boxes are two organizations,
\* each with its own door. A box sends by an act on its own line; the message may be delivered more than
\* once. The receiving door admits it only from a box it has a relationship with, only once per sending act,
\* and only as an observation that cites that act, so nothing another organization signs decides anything here.
\* Each bug config leaves one guard out.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS Boxes, Related, MaxActs, AllowUnknown, AllowReadmit, AllowDecide
VARIABLES sent, inflight, parent
vars == <<sent, inflight, parent>>

Init == sent = {} /\ inflight = {} /\ parent = <<>>

\* A sending box signs an act on its own line that sends a message; the act id is local to that box.
Send(b, i) == i \notin {s[2] : s \in {x \in sent : x[1] = b}}
              /\ sent' = sent \cup {<<b, i>>}
              /\ inflight' = inflight \cup {[from |-> b, act |-> i]}
              /\ UNCHANGED parent

Admitted(m) == \E k \in 1..Len(parent): parent[k].from = m.from /\ parent[k].cites = m.act

\* The receiving door. Delivery is at least once: a message stays in flight and may arrive again.
\* A refusal appends nothing.
Deliver(m) == /\ m \in inflight
              /\ Len(parent) < MaxActs
              /\ (m.from \in Related \/ AllowUnknown)
              /\ (~Admitted(m) \/ AllowReadmit)
              /\ parent' = Append(parent, [from |-> m.from, cites |-> m.act,
                                           class |-> IF AllowDecide THEN "act" ELSE "observation"])
              /\ UNCHANGED <<sent, inflight>>

Done == UNCHANGED vars
Next == \/ \E b \in Boxes, i \in 1..MaxActs: Send(b, i)
        \/ \E m \in inflight: Deliver(m)
        \/ Done

OnlyRelatedSenders == \A k \in 1..Len(parent): parent[k].from \in Related
EveryEntryCitesASentAct == \A k \in 1..Len(parent): <<parent[k].from, parent[k].cites>> \in sent
AdmittedOnce == \A j, k \in 1..Len(parent): (j # k) => ~(parent[j].from = parent[k].from /\ parent[j].cites = parent[k].cites)
NeverDecides == \A k \in 1..Len(parent): parent[k].class = "observation"
====
