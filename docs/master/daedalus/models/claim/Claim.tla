---- MODULE Claim ----
\* Agent claims (D11, "Claims: one agent per build"): an agent claims an item before building it, so two agents never build the same thing.
\* ATOMIC: the claim is a git ref push that fails when the ref exists (compare and set).
\* GUARD: the preflight refuses a merge whose author does not hold the item's claim.
EXTENDS FiniteSets, Naturals
CONSTANTS Agents, Items, ATOMIC, GUARD
VARIABLES holder, seen, building, pr, merged, stolen
vars == <<holder, seen, building, pr, merged, stolen>>
None == "none"

Init == /\ holder = [i \in Items |-> None]
        /\ seen = [a \in Agents |-> [i \in Items |-> None]]
        /\ building = [a \in Agents |-> {}]
        /\ pr = [a \in Agents |-> {}]
        /\ merged = [i \in Items |-> {}]
        /\ stolen = FALSE

\* An agent reads the claims (roadmap state) before it picks.
Look(a, i) == /\ merged[i] = {} /\ i \notin building[a]
              /\ seen' = [seen EXCEPT ![a][i] = holder[i]]
              /\ UNCHANGED <<holder, building, pr, merged, stolen>>

\* Atomic: the push succeeds only if no ref exists now. Not atomic: it trusts what it read and overwrites.
TakeClaim(a, i) == /\ merged[i] = {} /\ i \notin building[a]
                   /\ IF ATOMIC THEN holder[i] = None ELSE seen[a][i] = None
                   /\ stolen' = (stolen \/ (holder[i] # None /\ holder[i] # a))
                   /\ holder' = [holder EXCEPT ![i] = a]
                   /\ building' = [building EXCEPT ![a] = @ \cup {i}]
                   /\ UNCHANGED <<seen, pr, merged>>

OpenPR(a, i) == /\ i \in building[a] /\ i \notin pr[a]
                /\ pr' = [pr EXCEPT ![a] = @ \cup {i}]
                /\ UNCHANGED <<holder, seen, building, merged, stolen>>

\* The merge queue: with the guard, only the holder's PR merges, and merging releases the claim.
Merge(a, i) == /\ i \in pr[a]
               /\ GUARD => holder[i] = a
               /\ merged' = [merged EXCEPT ![i] = @ \cup {a}]
               /\ holder' = [holder EXCEPT ![i] = IF holder[i] = a THEN None ELSE holder[i]]
               /\ pr' = [pr EXCEPT ![a] = @ \ {i}]
               /\ building' = [building EXCEPT ![a] = @ \ {i}]
               /\ UNCHANGED <<seen, stolen>>

\* The guard refuses: the PR is closed and the agent stops building.
Refused(a, i) == /\ GUARD /\ i \in pr[a] /\ holder[i] # a
                 /\ pr' = [pr EXCEPT ![a] = @ \ {i}]
                 /\ building' = [building EXCEPT ![a] = @ \ {i}]
                 /\ UNCHANGED <<holder, seen, merged, stolen>>

\* A claim with no push for 24 hours expires; the agent may still be working.
Expire(i) == /\ holder[i] # None
             /\ holder' = [holder EXCEPT ![i] = None]
             /\ UNCHANGED <<seen, building, pr, merged, stolen>>

Done == /\ \A i \in Items: merged[i] # {}
        /\ UNCHANGED vars

Next == \/ \E a \in Agents, i \in Items: Look(a, i) \/ TakeClaim(a, i) \/ OpenPR(a, i) \/ Merge(a, i) \/ Refused(a, i)
        \/ \E i \in Items: Expire(i)
        \/ Done

\* Rules.
NoOverlap == \A i \in Items: Cardinality(merged[i]) <= 1
NeverStolen == ~stolen
====
