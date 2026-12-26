---- MODULE BoxLifecycleDO ----
\* One business's box on the hosted Naive platform on Neon (EE-546).
\* The box is its rows in Postgres. The database keeps a history of up to 30 days that can be
\* restored (PITR), so deleting the rows leaves restorable history behind. Object Storage (r2 here) holds
\* blobs and the nightly signed archives. Record payloads are encrypted in the
\* application under the box's data key; the wrapped data key lives in a key store.
EXTENDS Naturals
CONSTANTS AppEncrypt,    \* payloads in Postgres and Object Storage encrypted under the box key
          KeyStorePitr,  \* the key store itself keeps restorable history
          ExportOn
VARIABLES state, data, keys, exported, graceLeft
vars == <<state, data, keys, exported, graceLeft>>

\* data copies: the live rows (sqlite here), their PITR history, blobs and archives
\* key copies: the live wrapped key, and (if the key store has PITR) its history
Init == /\ state = "none" /\ data = {} /\ keys = {} /\ exported = FALSE /\ graceLeft = 0

Provision == /\ state = "none" /\ state' = "active"
             /\ data' = {"sqlite", "pitr", "r2"}
             /\ keys' = IF KeyStorePitr THEN {"live", "keyhist"} ELSE {"live"}
             /\ UNCHANGED <<exported, graceLeft>>
Suspend == state = "active" /\ state' = "suspended" /\ UNCHANGED <<data, keys, exported, graceLeft>>
Resume == state = "suspended" /\ state' = "active" /\ UNCHANGED <<data, keys, exported, graceLeft>>
Export == state \in {"active", "suspended", "closing"} /\ exported' = TRUE /\ UNCHANGED <<state, data, keys, graceLeft>>
Close == state \in {"active", "suspended"} /\ state' = "closing" /\ graceLeft' = 2 /\ UNCHANGED <<data, keys, exported>>
Cancel == state = "closing" /\ state' = "active" /\ graceLeft' = 0 /\ UNCHANGED <<data, keys, exported>>
Tick == state = "closing" /\ graceLeft > 0 /\ graceLeft' = graceLeft - 1 /\ UNCHANGED <<state, data, keys, exported>>
\* Delete the box's rows, its files and the live wrapped key.
\* PITR history of the rows (and of the key store, if it has one) remains for 30 days.
Delete == /\ state = "closing" /\ graceLeft = 0
          /\ (ExportOn => exported)
          /\ state' = "deleted"
          /\ data' = {"pitr"}
          /\ keys' = keys \ {"live"}
          /\ UNCHANGED <<exported, graceLeft>>
\* someone restores the rows from the PITR history (an operator error or an attacker with account access)
Restore == /\ state = "deleted" /\ "pitr" \in data
           /\ data' = data \cup {"sqlite"}
           /\ keys' = IF "keyhist" \in keys THEN keys \cup {"live"} ELSE keys
           /\ UNCHANGED <<state, exported, graceLeft>>
\* after 30 days the PITR windows end
AgeOut == /\ state = "deleted" /\ data' = data \ {"pitr", "sqlite"} /\ keys' = keys \ {"keyhist", "live"}
          /\ UNCHANGED <<state, exported, graceLeft>>

Next == Provision \/ Suspend \/ Resume \/ Export \/ Close \/ Cancel \/ Tick \/ Delete \/ Restore \/ AgeOut
Spec == Init /\ [][Next]_vars

\* a data copy is readable when it exists and either is plaintext or some key copy exists
Readable == data /= {} /\ (~AppEncrypt \/ keys /= {})
\* After deletion no copy of the box can be read, even by restoring history.
DeletedIsUnreadable == state = "deleted" => ~Readable
ExportBeforeDelete == state = "deleted" => exported
====
