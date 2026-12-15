---- MODULE WorkerReach ----
\* A digital worker's reach has two halves:
\*  inside:  the door admits its writes only while it is active and unexpired (reach.ts, built);
\*  outside: its sandbox credential lets it call models and approved hosts.
\* Mode "revoke": a suspend, end or expiry also closes the outside credential at once.
\* Mode "sync":   the outside credential is closed only by a later manual sync (today, per the 12-07 Worker.tla finding).
EXTENDS Naturals
CONSTANTS Mode, MaxT, Expires
VARIABLES status, t, egress, admittedBad, callsBad
vars == <<status, t, egress, admittedBad, callsBad>>

Live == status = "active" /\ t < Expires

Init == status = "proposed" /\ t = 0 /\ egress = "closed" /\ admittedBad = FALSE /\ callsBad = FALSE

\* Only a person activates (run.ts). Activation opens the outside credential.
Activate == status \in {"proposed", "suspended"} /\ t < Expires
  /\ status' = "active" /\ egress' = "open" /\ UNCHANGED <<t, admittedBad, callsBad>>

Close(s) == IF Mode = "revoke" THEN egress' = "closed" ELSE UNCHANGED egress

Suspend == status = "active" /\ status' = "suspended" /\ (Close("suspend")) /\ UNCHANGED <<t, admittedBad, callsBad>>
End == status \in {"active", "suspended"} /\ status' = "ended" /\ (Close("end")) /\ UNCHANGED <<t, admittedBad, callsBad>>

\* Time passes. In revoke mode the credential carries the same expiry, so it dies with the reach.
Tick == t < MaxT /\ t' = t + 1
  /\ (IF Mode = "revoke" /\ t + 1 >= Expires THEN egress' = "closed" ELSE UNCHANGED egress)
  /\ UNCHANGED <<status, admittedBad, callsBad>>

\* The worker submits a write; the door checks reach at admission (serialized by the door).
\* A refused write changes nothing; an admitted one is recorded as bad only if reach was gone.
Admit == Live /\ admittedBad' = (admittedBad \/ ~Live) /\ UNCHANGED <<status, t, egress, callsBad>>

\* The worker calls a model or host with its outside credential.
Call == egress = "open" /\ callsBad' = (callsBad \/ ~Live) /\ UNCHANGED <<status, t, egress, admittedBad>>

\* Manual sync closes the credential of a worker whose reach is gone.
Sync == ~Live /\ egress = "open" /\ egress' = "closed" /\ UNCHANGED <<status, t, admittedBad, callsBad>>

Next == Activate \/ Suspend \/ End \/ Tick \/ Admit \/ Call \/ Sync
Spec == Init /\ [][Next]_vars

NoWriteWithoutReach == ~admittedBad
NoOutsideReachWithoutReach == ~callsBad
====
