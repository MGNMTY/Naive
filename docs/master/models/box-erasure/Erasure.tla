---- MODULE Erasure ----
\* Convention 5: erase a person's data by deleting that person's key (crypto-shredding),
\* never by removing or rewriting a timeline line. Copies: the live box and the owner's archive.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS Subjects, MaxLen, EncryptPersonal, EraseByRewrite, ArchiveHoldsKeys
VARIABLES tl, arch, archKeys, keys, erased, pub
vars == <<tl, arch, archKeys, keys, erased, pub>>

Init == /\ tl = <<>> /\ arch = <<>> /\ archKeys = {} /\ keys = Subjects /\ erased = {} /\ pub = <<>>

\* A person's act about subject s. Its payload is ciphertext under s's key, or plain text in the bug config.
Write(s) == /\ s \notin erased /\ Len(tl) < MaxLen
            /\ tl' = Append(tl, [subj |-> s, enc |-> EncryptPersonal, tomb |-> FALSE])
            /\ UNCHANGED <<arch, archKeys, keys, erased, pub>>
\* The nightly signed archive copies the timeline. In the bug config it also copies live keys.
Archive == /\ arch' = tl /\ archKeys' = IF ArchiveHoldsKeys THEN keys ELSE {}
           /\ UNCHANGED <<tl, keys, erased, pub>>
\* A signed checkpoint of the timeline head goes outside the box (owner, witness).
Checkpoint == /\ pub' = tl /\ UNCHANGED <<tl, arch, archKeys, keys, erased>>
\* Erasure of subject s: delete its key and append a tombstone, or (bug) drop its lines.
Erase(s) == /\ s \notin erased /\ Len(tl) < MaxLen
            /\ erased' = erased \cup {s}
            /\ keys' = keys \ {s}
            /\ tl' = IF EraseByRewrite
                       THEN SelectSeq(tl, LAMBDA e: e.subj # s)
                       ELSE Append(tl, [subj |-> s, enc |-> TRUE, tomb |-> TRUE])
            /\ UNCHANGED <<arch, archKeys, pub>>
Done == Len(tl) = MaxLen /\ UNCHANGED vars
Next == \/ \E s \in Subjects: Write(s) \/ Erase(s)
        \/ Archive \/ Checkpoint \/ Done

Readable(e, ks) == ~e.tomb /\ (~e.enc \/ e.subj \in ks)
\* After erasure, no copy shows the person's data: not the box, not the archive.
ErasedUnreadable == \A s \in erased:
    /\ \A i \in 1..Len(tl): tl[i].subj = s => ~Readable(tl[i], keys)
    /\ \A i \in 1..Len(arch): arch[i].subj = s => ~Readable(arch[i], keys \cup archKeys)
\* Every published checkpoint is still a prefix of the timeline, so the chain still verifies.
ChainVerifies == Len(pub) <= Len(tl) /\ SubSeq(tl, 1, Len(pub)) = pub
====
