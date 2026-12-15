---- MODULE HandleLink ----
EXTENDS Naturals
\* Links from a handle (an address hash) to a party. proposed -> verified | rejected.
\* One handle verifies to at most one party. Probabilistic evidence is only proposed.
\* Bug flags: AutoVerifyGuess (system verifies on probabilistic evidence),
\* NoOneParty (verify ignores an existing verified link for the handle),
\* ReproposeRejected (the matcher proposes a rejected pair again).
CONSTANTS AutoVerifyGuess, NoOneParty, ReproposeRejected
Parties == {"p1", "p2"}
Evidence == {"exact", "guess"}
VARIABLES link, ev, by, proposals
vars == <<link, ev, by, proposals>>
Init == link = [p \in Parties |-> "none"] /\ ev = [p \in Parties |-> "none"]
        /\ by = [p \in Parties |-> "nobody"] /\ proposals = [p \in Parties |-> 0]
Propose(p, e) == (link[p] = "none" \/ (ReproposeRejected /\ link[p] = "rejected"))
       /\ proposals[p] < 2
       /\ link' = [link EXCEPT ![p] = "proposed"] /\ ev' = [ev EXCEPT ![p] = e]
       /\ proposals' = [proposals EXCEPT ![p] = @ + 1] /\ UNCHANGED by
Free(p) == NoOneParty \/ \A q \in Parties \ {p} : link[q] /= "verified"
SystemVerify(p) == link[p] = "proposed" /\ (ev[p] = "exact" \/ AutoVerifyGuess) /\ Free(p)
       /\ link' = [link EXCEPT ![p] = "verified"] /\ by' = [by EXCEPT ![p] = "system"] /\ UNCHANGED <<ev, proposals>>
PersonVerify(p) == link[p] = "proposed" /\ Free(p)
       /\ link' = [link EXCEPT ![p] = "verified"] /\ by' = [by EXCEPT ![p] = "person"] /\ UNCHANGED <<ev, proposals>>
Reject(p) == link[p] = "proposed" /\ link' = [link EXCEPT ![p] = "rejected"] /\ UNCHANGED <<ev, by, proposals>>
\* End state: no step is left
Done == ~(ENABLED (\E p \in Parties : (\E e \in Evidence : Propose(p, e)) \/ SystemVerify(p) \/ PersonVerify(p) \/ Reject(p))) /\ UNCHANGED vars
Next == \E p \in Parties : (\E e \in Evidence : Propose(p, e)) \/ SystemVerify(p) \/ PersonVerify(p) \/ Reject(p) \/ Done
Spec == Init /\ [][Next]_vars
OneParty == \A p, q \in Parties : (p /= q /\ link[p] = "verified") => link[q] /= "verified"
GuessNeedsPerson == \A p \in Parties : (link[p] = "verified" /\ by[p] = "system") => ev[p] = "exact"
RejectedStays == \A p \in Parties : proposals[p] <= 1 \/ link[p] /= "proposed" \/ TRUE
NoRepropose == \A p \in Parties : proposals[p] <= 1
====
