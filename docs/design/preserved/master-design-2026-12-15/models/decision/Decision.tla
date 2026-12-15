--------------------------- MODULE Decision ---------------------------
\* Lifecycle of one decision (section 22). Facts can change while the
\* decision waits on the person. Fresh = deciding rechecks that the
\* ranking was built on the current facts and re-ranks if not (the fix).
\* A rule-settled decision is decided by code, unless it is a one-way door.
\* A blocked option may lift a requirement, which opens a child decision,
\* up to MaxDepth.
EXTENDS Naturals
CONSTANTS Fresh, MaxFacts, MaxDepth

VARIABLES st, facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth
vars == <<st, facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>

Init == /\ st = "framed" /\ facts = 0 /\ rankedOn = 0 /\ decidedOn = 0
        /\ by = "none" /\ oneWay \in BOOLEAN /\ ruleSettled \in BOOLEAN
        /\ depth = 0

Score   == st = "framed" /\ st' = "scored"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
Rank    == st = "scored" /\ st' = "ranked" /\ rankedOn' = facts
           /\ UNCHANGED <<facts, decidedOn, by, oneWay, ruleSettled, depth>>
\* a blocked option worth lifting opens a child decision (new objective)
Lift    == st = "ranked" /\ depth < MaxDepth /\ depth' = depth + 1
           /\ UNCHANGED <<st, facts, rankedOn, decidedOn, by, oneWay, ruleSettled>>
Recommend == st = "ranked" /\ st' = "recommended"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
\* a fact a score rests on changes (new record, new constraint)
FactChange == facts < MaxFacts /\ st \in {"scored","ranked","recommended"}
           /\ facts' = facts + 1
           /\ UNCHANGED <<st, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
\* a stale ranking is rebuilt before anyone decides
Rerank  == Fresh /\ st = "recommended" /\ rankedOn # facts
           /\ st' = "scored"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
CanDecide == st = "recommended" /\ (Fresh => rankedOn = facts)
PersonDecides == CanDecide /\ ~ruleSettled
           /\ st' = "decided" /\ by' = "person" /\ decidedOn' = rankedOn
           /\ UNCHANGED <<facts, rankedOn, oneWay, ruleSettled, depth>>
CodeDecides == CanDecide /\ ruleSettled /\ ~oneWay
           /\ st' = "decided" /\ by' = "code" /\ decidedOn' = rankedOn
           /\ UNCHANGED <<facts, rankedOn, oneWay, ruleSettled, depth>>
\* a rule-settled one-way door still goes to the person
OneWayToPerson == CanDecide /\ ruleSettled /\ oneWay
           /\ st' = "decided" /\ by' = "person" /\ decidedOn' = rankedOn
           /\ UNCHANGED <<facts, rankedOn, oneWay, ruleSettled, depth>>
Watch   == st = "decided" /\ st' = "watching"
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
Outcome == st = "watching" /\ st' \in {"outcome","reversed"}
           /\ UNCHANGED <<facts, rankedOn, decidedOn, by, oneWay, ruleSettled, depth>>
Done    == st \in {"outcome","reversed"} /\ UNCHANGED vars

Next == Score \/ Rank \/ Lift \/ Recommend \/ FactChange \/ Rerank
        \/ PersonDecides \/ CodeDecides \/ OneWayToPerson \/ Watch \/ Outcome \/ Done

\* the decision was made on the facts as they stood when it was made
DecidedOnCurrentFacts == st = "decided" => decidedOn = facts
OneWayByPerson == (st \in {"decided","watching","outcome","reversed"} /\ oneWay) => by = "person"
DepthBounded == depth <= MaxDepth
=============================================================================
