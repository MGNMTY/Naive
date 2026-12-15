--------------------------- MODULE Decision ---------------------------
\* Lifecycle of one decision (section 22). Facts can change while the
\* decision waits on the person. Fresh = deciding rechecks that the
\* ranking was built on the current facts and re-ranks if not (the fix).
\* Only a person decides. A rule-settled answer is a compute step, not a decision.
\* A blocked option may lift a requirement, which opens a child decision,
\* up to MaxDepth.
EXTENDS Naturals
CONSTANTS Fresh, MaxFacts, MaxDepth

VARIABLES st, facts, rankedOn, decidedOn, by, depth
vars == <<st, facts, rankedOn, decidedOn, by, depth>>

Init == /\ st = "framed" /\ facts = 0 /\ rankedOn = 0 /\ decidedOn = 0
        /\ by = "none"
        /\ depth = 0

Score   == st = "framed" /\ st' = "scored"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, depth>>
Rank    == st = "scored" /\ st' = "ranked" /\ rankedOn' = facts
           /\ UNCHANGED <<facts, decidedOn, by, depth>>
\* a blocked option worth lifting opens a child decision (new objective)
Lift    == st = "ranked" /\ depth < MaxDepth /\ depth' = depth + 1
           /\ UNCHANGED <<st, facts, rankedOn, decidedOn, by>>
Recommend == st = "ranked" /\ st' = "recommended"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, depth>>
\* a fact a score rests on changes (new record, new constraint)
FactChange == facts < MaxFacts /\ st \in {"scored","ranked","recommended"}
           /\ facts' = facts + 1
           /\ UNCHANGED <<st, rankedOn, decidedOn, by, depth>>
\* a stale ranking is rebuilt before anyone decides
Rerank  == Fresh /\ st = "recommended" /\ rankedOn # facts
           /\ st' = "scored"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, depth>>
CanDecide == st = "recommended" /\ (Fresh => rankedOn = facts)
PersonDecides == CanDecide
           /\ st' = "decided" /\ by' = "person" /\ decidedOn' = rankedOn
           /\ UNCHANGED <<facts, rankedOn, depth>>
Watch   == st = "decided" /\ st' = "watching"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, depth>>
Outcome == st = "watching" /\ st' \in {"outcome","reversed"}
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, depth>>
Done    == st \in {"outcome","reversed"} /\ UNCHANGED vars

Next == Score \/ Rank \/ Lift \/ Recommend \/ FactChange \/ Rerank
        \/ PersonDecides \/ Watch \/ Outcome \/ Done

\* the decision was made on the facts as they stood when it was made
DecidedOnCurrentFacts == st = "decided" => decidedOn = facts
ByPerson == st \in {"decided","watching","outcome","reversed"} => by = "person"
DepthBounded == depth <= MaxDepth
=============================================================================
