---- MODULE OwnFields ----
\* A person agrees what a build is to do. Then agents claim it, one at a time, and only the holder pushes. The name of
\* the holder is a field the claim itself writes. The rule: whoever the node names as its holder made the last claim,
\* what a person agreed still stands, and an agent can claim at all.
\* MODE "design": the claim's own field is part of the move, and any other write of it is refused.
\* MODE "anywrite": the field is part of the move, and a change of content may write it as well.
\* MODE "sender": the claim writes the name its sender gives, and not who signed.
\* MODE "wide": an event writes any field as part of its move, so a claim rewrites what was agreed.
\* MODE "content": the claim's field is content like any other, so an agent's claim of agreed work is held.
CONSTANT MODE
VARIABLES state, holder, claimer, spec
vars == <<state, holder, claimer, spec>>
Agents == {"scout", "rover"}
Init == state = "ready" /\ holder = "none" /\ claimer = "none" /\ spec = "agreed"
Claim(a) == /\ state = "ready" /\ MODE # "content"
            /\ state' = "claimed" /\ claimer' = a
            /\ holder' \in IF MODE = "sender" THEN Agents ELSE {a}
            /\ spec' \in IF MODE = "wide" THEN {"agreed", "rewritten"} ELSE {spec}
Amend(a) == state = "claimed" /\ MODE = "anywrite" /\ holder' = a /\ UNCHANGED <<state, claimer, spec>>
Lapse == state = "claimed" /\ state' = "ready" /\ holder' = "none" /\ claimer' = "none" /\ UNCHANGED spec
Next == (\E a \in Agents : Claim(a) \/ Amend(a)) \/ Lapse \/ UNCHANGED vars
Spec == Init /\ [][Next]_vars /\ WF_vars(\E a \in Agents : Claim(a))
HolderClaimedIt == holder = claimer
AgreedStands == spec = "agreed"
SomebodyClaims == <>(state = "claimed")
====
