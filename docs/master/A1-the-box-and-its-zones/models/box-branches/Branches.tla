---- MODULE Branches ----
\* Article 5. A box keeps one line. Drafts and what-if scenarios run in a sandbox copy. Nothing in the
\* sandbox reaches the box except as a new act a person signs at the box's door, under the box's
\* keys as they are then. The bug config lets a sandbox branch merge its acts in as they are.
EXTENDS Naturals, Sequences
CONSTANTS MaxActs, AllowMerge
VARIABLES keyLive, box, sandbox
vars == <<keyLive, box, sandbox>>
Init == keyLive = TRUE /\ box = <<>> /\ sandbox = <<>>
SandboxAct == keyLive /\ Len(sandbox) < MaxActs /\ sandbox' = Append(sandbox, [door |-> "sandbox", keyLiveAtAdmit |-> TRUE]) /\ UNCHANGED <<keyLive, box>>
\* The signer's key is revoked (stolen laptop, person left).
Revoke == keyLive /\ keyLive' = FALSE /\ UNCHANGED <<box, sandbox>>
\* A person replays a sandbox result as a new act through the box's door.
Replay == keyLive /\ Len(sandbox) > 0 /\ Len(box) < MaxActs
          /\ box' = Append(box, [door |-> "box", keyLiveAtAdmit |-> keyLive])
          /\ UNCHANGED <<keyLive, sandbox>>
Merge == AllowMerge /\ Len(sandbox) > 0 /\ Len(box) + Len(sandbox) <= MaxActs
         /\ box' = box \o sandbox /\ sandbox' = <<>> /\ UNCHANGED keyLive
\* The door refuses an act whose key is not live; that refusal appends nothing.
Done == UNCHANGED vars
Next == SandboxAct \/ Revoke \/ Replay \/ Merge \/ Done
EveryActPassedTheBoxDoor == \A i \in 1..Len(box): box[i].door = "box" /\ box[i].keyLiveAtAdmit
====
