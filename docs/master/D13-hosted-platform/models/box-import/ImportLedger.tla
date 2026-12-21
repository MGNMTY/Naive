---- MODULE ImportLedger ----
\* The import of a business folder, against the box conventions of 2026-12-17:
\* one line per box, append only (EE-385), a signed receipt at admission (EE-384),
\* an import is one signed act over a manifest and each record enters as an
\* observation that cites it (EE-387), and a person's data sits under that
\* person's own key (EE-386).
\* Two records stand for the folder: r1 names person p1, r2 names nobody.
\* Either record may be one the replay must refuse (bad is chosen at Init).
EXTENDS Naturals, Sequences, FiniteSets

CONSTANTS AppendFirst,       \* append each record as it is replayed, with a receipt, instead of after a dry run
          NoManifest,        \* admit the records without the signed manifest act
          BoxKeyForPersons   \* encrypt a person's record under the box key, not the person's key

Recs == {"r1", "r2"}
Owner == [r \in Recs |-> IF r = "r1" THEN "p1" ELSE "none"]
Persons == {"p1"}
KeyOf(r) == IF Owner[r] /= "none" /\ ~BoxKeyForPersons THEN Owner[r] ELSE "box"
Manifest == [kind |-> "manifest", rec |-> "none", key |-> "box"]
Obs(r) == [kind |-> "obs", rec |-> r, key |-> KeyOf(r)]
Tomb(p) == [kind |-> "tombstone", rec |-> p, key |-> "none"]

VARIABLES box, bad, done, log, receipts, keys, erased
vars == <<box, bad, done, log, receipts, keys, erased>>

Init == /\ box = "importing" /\ bad \in SUBSET Recs /\ done = {}
        /\ log = <<>> /\ receipts = {} /\ keys = {"box"} /\ erased = {}

\* Replay one record through its kind's machine.
\* Design: a dry run, nothing is appended. AppendFirst: the line goes in at once and the actor gets a receipt.
Check(r) == /\ box = "importing" /\ r \notin done /\ done \cap bad = {}
            /\ done' = done \cup {r}
            /\ IF AppendFirst
                 THEN /\ log' = IF log = <<>> /\ ~NoManifest
                                  THEN <<Manifest, Obs(r)>> ELSE Append(log, Obs(r))
                      /\ receipts' = receipts \cup {Len(log')}
                      /\ keys' = keys \cup (IF KeyOf(r) = "box" THEN {} ELSE {KeyOf(r)})
                 ELSE UNCHANGED <<log, receipts, keys>>
            /\ UNCHANGED <<box, bad, erased>>

\* A record the kind cannot reach refuses the whole import: nothing is founded.
Refuse == /\ box = "importing" /\ done \cap bad /= {}
          /\ box' = "absent" /\ log' = <<>> /\ keys' = {"box"}
          /\ UNCHANGED <<bad, done, receipts, erased>>

\* Every record passed: the manifest act and every observation are appended together, one receipt.
Commit == /\ box = "importing" /\ done = Recs /\ done \cap bad = {}
          /\ box' = "active"
          /\ IF AppendFirst
               THEN UNCHANGED <<log, receipts, keys>>
               ELSE /\ log' = (IF NoManifest THEN <<>> ELSE <<Manifest>>)
                              \o <<Obs("r1"), Obs("r2")>>
                    /\ receipts' = receipts \cup {Len(log')}
                    /\ keys' = keys \cup {KeyOf(r) : r \in Recs}
          /\ UNCHANGED <<bad, done, erased>>

\* Later, a person is erased by deleting their key and appending a tombstone (EE-386).
Erase(p) == /\ box = "active" /\ p \notin erased
            /\ erased' = erased \cup {p} /\ keys' = keys \ {p}
            /\ log' = Append(log, Tomb(p))
            /\ UNCHANGED <<box, bad, done, receipts>>

Next == (\E r \in Recs : Check(r)) \/ Refuse \/ Commit \/ (\E p \in Persons : Erase(p))
Spec == Init /\ [][Next]_vars

TypeOK == box \in {"importing", "active", "absent"}

\* A refused import founds nothing: no line of it stays.
RefusedFoundsNothing == box = "absent" => log = <<>>
\* Every receipt handed out still names a prefix of the log: no admitted line was taken back.
ReceiptsHold == \A n \in receipts : n <= Len(log)
\* Every imported record cites the signed manifest act written before it.
EveryLineCitesTheAct == \A i \in 1..Len(log) :
    log[i].kind = "obs" => \E j \in 1..(i - 1) : log[j].kind = "manifest"
\* Once a person is erased, no line about them can be read.
ErasedUnreadable == \A i \in 1..Len(log) :
    (log[i].kind = "obs" /\ Owner[log[i].rec] \in erased) => log[i].key \notin keys
====
