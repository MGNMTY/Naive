------------------------------ MODULE End ------------------------------
\* What a worker's end takes from it. The end is several steps: the record says ended, then
\* the tokens are read and written back revoked. A process can be killed between them, a
\* person can issue a token at the same moment, and an older copy of the record can be on
\* its way to the disk. Issuing reads whether the worker is live, reads the tokens and
\* writes them back.
EXTENDS Naturals, FiniteSets

CONSTANTS Issuers, Locked, Swept, Compared   \* Locked: issue and revoke hold one lock; Swept: the expiry sweep finishes an end that was killed; Compared: a write of the record names the version it read

VARIABLES
  status,    \* the worker record: "active" | "ended"
  version,   \* moves with every write of the record
  live,      \* the unrevoked tokens in the file
  issued,    \* the tokens handed to someone
  lock,      \* "free" or who holds it
  ending,    \* "idle" | "recorded" | "read" | "killed" | "done"
  endSaw,    \* the tokens the revocation read
  pc, saw,   \* each issuer: its step, and the tokens it read
  copy, base \* the older copy of the record: "none" | "judged" | "written", and the version it was judged by

vars == <<status, version, live, issued, lock, ending, endSaw, pc, saw, copy, base>>

Init == /\ status = "active" /\ version = 0 /\ live = {} /\ issued = {} /\ lock = "free"
        /\ ending = "idle" /\ endSaw = {} /\ copy = "none" /\ base = 0
        /\ pc = [i \in Issuers |-> "idle"] /\ saw = [i \in Issuers |-> {}]

Take(who) == ~Locked \/ lock = "free" \/ lock = who
Hold(who) == lock' = IF Locked THEN who ELSE lock
Drop == lock' = IF Locked THEN "free" ELSE lock

\* The end: the record, then the tokens.
Record == /\ ending = "idle" /\ status = "active" /\ status' = "ended" /\ version' = version + 1 /\ ending' = "recorded"
          /\ UNCHANGED <<live, issued, lock, endSaw, pc, saw, copy, base>>
ReadTokens == /\ ending = "recorded" /\ Take("end") /\ Hold("end") /\ endSaw' = live /\ ending' = "read"
              /\ UNCHANGED <<status, version, live, issued, pc, saw, copy, base>>
Revoke == /\ ending = "read" /\ live' = {} /\ ending' = "done" /\ Drop
          /\ UNCHANGED <<status, version, issued, endSaw, pc, saw, copy, base>>
\* A killed holder's lock is taken over, so a kill frees it.
Kill == /\ ending \in {"recorded", "read"} /\ ending' = "killed" /\ lock' = IF lock = "end" THEN "free" ELSE lock
        /\ UNCHANGED <<status, version, live, issued, endSaw, pc, saw, copy, base>>
Sweep == /\ Swept /\ ending = "killed" /\ ending' = "recorded"
         /\ UNCHANGED <<status, version, live, issued, lock, endSaw, pc, saw, copy, base>>

\* Issuing one token.
Ask(i) == /\ pc[i] = "idle" /\ Take(i) /\ status = "active" /\ Hold(i)
          /\ saw' = [saw EXCEPT ![i] = live] /\ pc' = [pc EXCEPT ![i] = "read"]
          /\ UNCHANGED <<status, version, live, issued, ending, endSaw, copy, base>>
Give(i) == /\ pc[i] = "read" /\ live' = saw[i] \cup {i} /\ issued' = issued \cup {i}
           /\ pc' = [pc EXCEPT ![i] = "done"] /\ Drop
           /\ UNCHANGED <<status, version, ending, endSaw, saw, copy, base>>

\* An older copy of the record, judged while the worker was active and written later.
Judge == /\ copy = "none" /\ status = "active" /\ copy' = "judged" /\ base' = version
         /\ UNCHANGED <<status, version, live, issued, lock, ending, endSaw, pc, saw>>
WriteCopy == /\ copy = "judged" /\ copy' = "written"
             /\ IF Compared /\ base # version THEN UNCHANGED <<status, version>>
                ELSE status' = "active" /\ version' = version + 1
             /\ UNCHANGED <<live, issued, lock, ending, endSaw, pc, saw, base>>

Stop == ending \in {"done", "killed"} /\ (\A i \in Issuers : pc[i] # "read") /\ UNCHANGED vars

Next == Record \/ ReadTokens \/ Revoke \/ Kill \/ Sweep \/ Judge \/ WriteCopy \/ Stop
        \/ \E i \in Issuers : Ask(i) \/ Give(i)
Spec == Init /\ [][Next]_vars

\* Rules
Settled == ending = "done" /\ \A i \in Issuers : pc[i] # "read"
TokenUnrevokedOnlyBeforeEnd == Settled => live = {}
\* Nobody holds a token the list does not show, so a person can always revoke it.
EveryTokenIsListed == ending = "idle" => issued \subseteq live
EndedStaysEnded == ending # "idle" => status = "ended"
\* An end that was killed is always finished by a sweep that may run.
KilledCanFinish == ending = "killed" => ENABLED Sweep
=============================================================================
