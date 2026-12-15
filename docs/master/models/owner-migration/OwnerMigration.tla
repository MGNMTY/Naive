---- MODULE OwnerMigration ----
\* R4: an owner change is a migration act.
\* Record type t is owned by process group 1.2 ("pg"). An amendment adds a
\* writer in another process group, so T8 moves t's owner up to function 1
\* ("fn"). The door places every write by the CURRENT owner. The question is
\* what happens to what already sits at the old place: the stored section,
\* an agent's draft held for a person, and an open request for t.
CONSTANTS MigrationOn,  \* the build check refuses an owner change that ships without a migration act
          MovesHeld     \* the one migration act also moves held drafts and open requests
VARIABLES owner, recAt, draftAt, reqTo, changed
vars == <<owner, recAt, draftAt, reqTo, changed>>
Places == {"pg", "fn"}

Init == /\ owner = "pg" /\ recAt = {} /\ draftAt = "none"
        /\ reqTo = "none" /\ changed = FALSE

\* a step of the owner writes t through the door, which places it by owner
Write == /\ recAt' = recAt \cup {owner}
         /\ UNCHANGED <<owner, draftAt, reqTo, changed>>

\* an agent's draft of t is held in the owner's master record for a person
Draft == /\ draftAt = "none"
         /\ draftAt' = owner
         /\ UNCHANGED <<owner, recAt, reqTo, changed>>

\* the person accepts: the held section is written where it is held
Accept == /\ draftAt /= "none"
          /\ recAt' = recAt \cup {draftAt}
          /\ draftAt' = "none"
          /\ UNCHANGED <<owner, reqTo, changed>>

\* an import of t finds nothing and raises one request to t's owner (B8)
Raise == /\ recAt = {} /\ reqTo = "none"
         /\ reqTo' = owner
         /\ UNCHANGED <<owner, recAt, draftAt, changed>>

\* only the owner's steps may write t (T5), so only a request to the owner is answered
Answer == /\ reqTo /= "none" /\ reqTo = owner
          /\ recAt' = recAt \cup {owner}
          /\ reqTo' = "none"
          /\ UNCHANGED <<owner, draftAt, changed>>

Move(p) == IF p = "none" THEN "none" ELSE "fn"

\* the build installs the new placement; with a migration it moves everything in one act
ChangeOwner == /\ ~changed
               /\ owner' = "fn" /\ changed' = TRUE
               /\ IF MigrationOn
                    THEN /\ recAt' = IF recAt = {} THEN {} ELSE {"fn"}
                         /\ draftAt' = IF MovesHeld THEN Move(draftAt) ELSE draftAt
                         /\ reqTo' = IF MovesHeld THEN Move(reqTo) ELSE reqTo
                    ELSE UNCHANGED <<recAt, draftAt, reqTo>>

Done == /\ changed /\ draftAt = "none" /\ reqTo = "none" /\ UNCHANGED vars

Next == Write \/ Draft \/ Accept \/ Raise \/ Answer \/ ChangeOwner \/ Done
Spec == Init /\ [][Next]_vars

\* every stored section of t sits in its current owner's master record
RecordsWithOwner == recAt \subseteq {owner}
\* a held draft of t is held where t's owner is
DraftWithOwner == draftAt \in {"none", owner}
\* an open request for t is addressed to the element that may write t
RequestToOwner == reqTo \in {"none", owner}
====
