---- MODULE BoxLifecycle ----
\* One business's box on the hosted Naive platform: its data lives in three copies
\* (its database, backups, blobs), all encrypted under the box's own key.
EXTENDS Naturals
CONSTANTS ShredOn, ExportOn
VARIABLES state, copies, keyAlive, exported, graceLeft
vars == <<state, copies, keyAlive, exported, graceLeft>>
Copies == {"db", "backup", "blobs"}

Init == /\ state = "none" /\ copies = {} /\ keyAlive = FALSE /\ exported = FALSE /\ graceLeft = 0

Provision == state = "none" /\ state' = "active" /\ copies' = Copies /\ keyAlive' = TRUE
             /\ UNCHANGED <<exported, graceLeft>>
Suspend == state = "active" /\ state' = "suspended" /\ UNCHANGED <<copies, keyAlive, exported, graceLeft>>
Resume == state = "suspended" /\ state' = "active" /\ UNCHANGED <<copies, keyAlive, exported, graceLeft>>
Export == state \in {"active", "suspended", "closing"} /\ exported' = TRUE /\ UNCHANGED <<state, copies, keyAlive, graceLeft>>
\* a person's signed act asks to close; a grace period runs (cancellable)
Close == state \in {"active", "suspended"} /\ state' = "closing" /\ graceLeft' = 2 /\ UNCHANGED <<copies, keyAlive, exported>>
Cancel == state = "closing" /\ state' = "active" /\ graceLeft' = 0 /\ UNCHANGED <<copies, keyAlive, exported>>
Tick == state = "closing" /\ graceLeft > 0 /\ graceLeft' = graceLeft - 1 /\ UNCHANGED <<state, copies, keyAlive, exported>>
Delete == /\ state = "closing" /\ graceLeft = 0
          /\ (ExportOn => exported)
          /\ state' = "deleted"
          /\ IF ShredOn THEN keyAlive' = FALSE /\ copies' = {"backup"}  \* backups age out later, but are unreadable now
             ELSE keyAlive' = keyAlive /\ copies' = {"backup"}           \* only the live db and blobs dropped
          /\ UNCHANGED <<exported, graceLeft>>
Done == state = "deleted" /\ UNCHANGED vars

Next == Provision \/ Suspend \/ Resume \/ Export \/ Close \/ Cancel \/ Tick \/ Delete \/ Done
Spec == Init /\ [][Next]_vars

\* After deletion no copy of the box can be read.
DeletedIsUnreadable == state = "deleted" => (copies = {} \/ ~keyAlive)
\* A box is never deleted before its owner was offered (and took) an export.
ExportBeforeDelete == state = "deleted" => exported
====
