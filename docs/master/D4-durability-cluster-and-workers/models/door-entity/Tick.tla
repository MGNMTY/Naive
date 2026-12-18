---- MODULE Tick ----
\* A business's loop tick. The Business entity handles Tick for due slot s and sends itself Tick for s + 1
\* with DeliverAt. Messages are persisted (cluster MessageStorage); a crash after the successor is sent but
\* before the Tick is marked processed redelivers the Tick, whose handler sends the successor again.
\* Storage recognises a duplicate only by the payload's PrimaryKey (cluster/Envelope.ts, primaryKey).
\* PK = TRUE:  Tick's PrimaryKey is business id plus due slot, so the second send of one successor is a duplicate.
\* PK = FALSE: Tick has no PrimaryKey, so every send is a new message.
EXTENDS Naturals, FiniteSets
CONSTANTS PK, MaxSlot, MaxCrash
VARIABLES store, processed, fresh, crashes
vars == <<store, processed, fresh, crashes>>

\* A message is <<id, slot>>.
Put(s) == LET id == IF PK THEN s ELSE fresh IN
  IF \E m \in store : m[1] = id THEN UNCHANGED <<store, fresh>>
  ELSE store' = store \cup {<<id, s>>} /\ fresh' = fresh + 1

Init == store = {<<IF PK THEN 1 ELSE 100, 1>>} /\ processed = {} /\ fresh = 101 /\ crashes = 0

Pending(m) == m \in store /\ m[1] \notin processed

\* Handle the Tick: send the successor (unless the last slot), then mark processed.
Handle(m) == Pending(m) /\ processed' = processed \cup {m[1]} /\ UNCHANGED crashes
  /\ IF m[2] < MaxSlot THEN Put(m[2] + 1) ELSE UNCHANGED <<store, fresh>>

\* Send the successor, then crash before marking processed: the Tick is redelivered.
SendThenCrash(m) == Pending(m) /\ m[2] < MaxSlot /\ crashes < MaxCrash
  /\ Put(m[2] + 1) /\ crashes' = crashes + 1 /\ UNCHANGED processed

Next == \E m \in store : Handle(m) \/ SendThenCrash(m)
Spec == Init /\ [][Next]_vars

\* One chain: at most one Tick message per due slot.
OneTickPerSlot == \A s \in 1..MaxSlot : Cardinality({m \in store : m[2] = s}) <= 1
====
