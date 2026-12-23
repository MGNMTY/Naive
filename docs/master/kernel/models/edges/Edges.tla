---- MODULE Edges ----
\* Edges come from producers declared on kinds. STRATIFIED = TRUE: a producer reads only a
\* node's own state (stratum 1). FALSE: a producer may read effective standing (stratum 3).
\* Node a is down in itself. Node b depends on a over an edge that b's producer emits
\* while b holds an open request (own state), or, unstratified, while b is sound.
EXTENDS Naturals
CONSTANTS STRATIFIED
VARIABLES standingB, rounds
vars == <<standingB, rounds>>
OwnRequestOpen == TRUE
EdgeExists(sb) == IF STRATIFIED THEN OwnRequestOpen ELSE sb = "sound"
\* One propagation round: b reads a over the edge if the edge exists.
NextStanding(sb) == IF EdgeExists(sb) THEN "down" ELSE "sound"
Init == standingB = "sound" /\ rounds = 0
Round == rounds < 6 /\ standingB' = NextStanding(standingB) /\ rounds' = rounds + 1
Stop == rounds = 6 /\ UNCHANGED vars
Next == Round \/ Stop
\* Rule: after the first round, propagation has settled: another round changes nothing.
Settles == rounds >= 1 => NextStanding(standingB) = standingB
====
