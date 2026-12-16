---- MODULE Connection ----
\* One connection of a business to an outside system (C5 7.1, EE-310): declared, connected, failing, revoked.
\* Nango sits behind Naive's connection port and holds the token in the Naive platform's vault; the box holds only the
\* connection record. Only a person declares, connects or revokes. Revoke is written box-first, then Nango's
\* connection is deleted, and a sweep deletes a stray one a crash left behind. A worker's call goes through the bridge,
\* which reads the box first. Each bug constant drops one guard, so each rule is shown to be load-bearing.
CONSTANTS NangoConnects, CallUnchecked, NangoFirst, Reconnect
VARIABLES st, token, connectedBy, calledIn, deleted, wasRevoked
vars == <<st, token, connectedBy, calledIn, deleted, wasRevoked>>

Init == st = "absent" /\ token = "none" /\ connectedBy = "nobody" /\ calledIn = "none" /\ deleted = FALSE /\ wasRevoked = FALSE

PersonDeclares == st = "absent" /\ st' = "declared" /\ UNCHANGED <<token, connectedBy, calledIn, deleted, wasRevoked>>
\* Nango's hosted auth finishes for the person who started the flow: the vault holds a token, the box is unchanged.
AuthFinishes == st = "declared" /\ token = "none" /\ ~deleted /\ token' = "live" /\ UNCHANGED <<st, connectedBy, calledIn, deleted, wasRevoked>>
\* Nango's auth webhook reaches the bridge; the connect is the person's act, signed by them.
PersonConnects == st = "declared" /\ token = "live" /\ st' = "connected" /\ connectedBy' = "person" /\ UNCHANGED <<token, calledIn, deleted, wasRevoked>>
\* Bug: the webhook itself fires connect, so Nango, not the person, connects.
NangoConnectsIt == NangoConnects /\ st = "declared" /\ token = "live" /\ st' = "connected" /\ connectedBy' = "nango" /\ UNCHANGED <<token, calledIn, deleted, wasRevoked>>
\* A worker's call through the bridge: the bridge reads the box and calls only a connected connection.
WorkerCalls == token = "live" /\ (st = "connected" \/ CallUnchecked) /\ calledIn' = st /\ UNCHANGED <<st, token, connectedBy, deleted, wasRevoked>>
\* A failed refresh or a refused probe past the retry bound: the system observes it.
CallsFail == st = "connected" /\ st' = "failing" /\ UNCHANGED <<token, connectedBy, calledIn, deleted, wasRevoked>>
Recovers == st = "failing" /\ token = "live" /\ st' = "connected" /\ UNCHANGED <<token, connectedBy, calledIn, deleted, wasRevoked>>
\* Box-first: the person's revoke is the box write.
PersonRevokes == st \in {"connected", "failing"} /\ st' = "revoked" /\ wasRevoked' = TRUE /\ UNCHANGED <<token, connectedBy, calledIn, deleted>>
\* The Naive platform deletes Nango's connection after the box write, or the sweep deletes the stray one later.
DeleteInNango == token = "live" /\ (st = "revoked" \/ (NangoFirst /\ st \in {"connected", "failing"}))
  /\ token' = "none" /\ deleted' = TRUE /\ UNCHANGED <<st, connectedBy, calledIn, wasRevoked>>
\* Bug: a revoked connection is connected again.
Reconnects == Reconnect /\ st = "revoked" /\ token = "live" /\ st' = "connected" /\ UNCHANGED <<token, connectedBy, calledIn, deleted, wasRevoked>>
Done == st = "revoked" /\ token = "none" /\ UNCHANGED vars

Next == PersonDeclares \/ AuthFinishes \/ PersonConnects \/ NangoConnectsIt \/ WorkerCalls \/ CallsFail \/ Recovers
  \/ PersonRevokes \/ DeleteInNango \/ Reconnects \/ Done
Spec == Init /\ [][Next]_vars

\* A worker reaches a tool only while its connection is connected, so a stray token after a revoke is never used.
UsedOnlyWhenConnected == calledIn \in {"none", "connected"}
\* Only the person who started the flow connects; Nango's webhook never does.
ConnectOnlyByPerson == connectedBy \in {"nobody", "person"}
\* Nango's connection is deleted only after the box says revoked, so the box never shows a connection live with no token behind it because of a revoke.
DeletedOnlyAfterRevoked == deleted => st = "revoked"
\* A revoked connection never returns: a person declares a new one.
RevokedStays == wasRevoked => st = "revoked"
====
