---- MODULE StorageNeed ----
\* One record type in one box. A release states what the type needs from storage (0 low, 1 high);
\* the box's store states what it provides (0 a folder of files, 1 the hosted store).
\* The box is pinned to one release. WRITE_GUARD = TRUE refuses a write when the store cannot hold the type
\* at the pinned release. PIN_GUARD = TRUE refuses a move to a release whose need the store cannot meet
\* while the box holds records of the type. FROZEN = TRUE means a release a box is pinned to never changes.
EXTENDS Naturals
CONSTANTS WRITE_GUARD, PIN_GUARD, FROZEN
VARIABLES need, pin, store, records
vars == <<need, pin, store, records>>

Releases == {1, 2}
Fits(r) == need[r] <= store

Init == need = [r \in Releases |-> 0] /\ pin = 1 /\ store = 0 /\ records = FALSE

\* A later release raises what the type needs, for example it starts to change together with another type.
ReleaseRaisesNeed == need[2] = 0 /\ (FROZEN => pin = 1) /\ need' = [need EXCEPT ![2] = 1] /\ UNCHANGED <<pin, store, records>>
\* The box writes a first record of the type.
Write == ~records /\ (WRITE_GUARD => Fits(pin)) /\ records' = TRUE /\ UNCHANGED <<need, pin, store>>
\* The box moves its pin to the later release.
MovePin == pin = 1 /\ (PIN_GUARD => (records => Fits(2))) /\ pin' = 2 /\ UNCHANGED <<need, store, records>>
\* The box is imported into the hosted store.
MoveStore == store = 0 /\ store' = 1 /\ UNCHANGED <<need, pin, records>>
Done == pin = 2 /\ UNCHANGED vars

Next == ReleaseRaisesNeed \/ Write \/ MovePin \/ MoveStore \/ Done

\* A box never holds records of a type its store cannot hold at the release it is pinned to.
HeldMeansFits == records => Fits(pin)
\* The route to the type is locked exactly when the store cannot hold it: computed, never stored.
Locked == ~Fits(pin)
TypeOK == pin \in Releases /\ store \in {0, 1} /\ records \in BOOLEAN
====
