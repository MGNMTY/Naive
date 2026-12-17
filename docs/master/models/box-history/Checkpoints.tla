---- MODULE Checkpoints ----
\* Tamper evidence: the timeline is a Merkle log (RFC 9162 style) whose signed checkpoints are held
\* outside the operator's control. An audit accepts the log only when every held checkpoint is a
\* prefix of it (a consistency proof). The operator can always try to rewrite history.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS MaxLen, CheckpointsOutside, ReceiptAtAdmit
VARIABLES log, orig, cps, verdict, audited, cover
vars == <<log, orig, cps, verdict, audited, cover>>
Init == log = <<>> /\ orig = <<>> /\ cps = {} /\ verdict = "none" /\ audited = <<>> /\ cover = 0
\* The door admits an act. With a receipt, the actor gets back a signed checkpoint that includes it
\* (like a signed certificate timestamp in Certificate Transparency).
Admit == /\ Len(log) < MaxLen /\ log' = Append(log, "act") /\ orig' = Append(orig, "act")
         /\ cps' = IF ReceiptAtAdmit THEN cps \cup {Append(log, "act")} ELSE cps
         /\ UNCHANGED <<verdict, audited, cover>>
\* A signed checkpoint (size and root) of the current log is published.
Checkpoint == /\ Len(log) > 0 /\ cps' = cps \cup {log} /\ UNCHANGED <<log, orig, verdict, audited, cover>>
\* The operator forges the first line. Checkpoints it holds itself are re-signed to match.
Rewrite == /\ Len(log) > 0 /\ log[1] = "act"
           /\ log' = [log EXCEPT ![1] = "forged"]
           /\ cps' = IF CheckpointsOutside THEN cps ELSE {[c EXCEPT ![1] = "forged"] : c \in cps}
           /\ UNCHANGED <<orig, verdict, audited, cover>>
Max(S) == IF S = {} THEN 0 ELSE CHOOSE m \in S: \A n \in S: n <= m
Audit == /\ verdict' = IF \A c \in cps: SubSeq(log, 1, Len(c)) = c THEN "pass" ELSE "fail"
         /\ audited' = log /\ cover' = Max({Len(c) : c \in cps})
         /\ UNCHANGED <<log, orig, cps>>
Done == Len(log) = MaxLen /\ UNCHANGED vars
Next == Admit \/ Checkpoint \/ Rewrite \/ Audit \/ Done
\* A passing audit means no line covered by a checkpoint was changed.
PassMeansUntampered == verdict = "pass" => SubSeq(audited, 1, cover) = SubSeq(orig, 1, cover)
====
