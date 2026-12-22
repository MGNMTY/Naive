---- MODULE Baseline ----
\* A claim check's shrink-only list. A claim is failing when its subject fails the term
\* and the text does not say so. The gate decides whether a head may merge onto main.
EXTENDS FiniteSets, Naturals
CONSTANTS Claims, Start, SetRule
VARIABLES main, head, list
vars == <<main, head, list>>

Init == /\ main = Start /\ head = Start /\ list = Start

Fix(c)    == /\ c \in head /\ head' = head \ {c} /\ UNCHANGED <<main, list>>
Narrow(c) == /\ c \notin head /\ head' = head \cup {c} /\ UNCHANGED <<main, list>>

\* set rule: every failing claim at head is on main's list (keyed by claim)
\* count rule (what preflight-baselines.ts does today): no more failing claims than listed
Gate == IF SetRule THEN head \subseteq list ELSE Cardinality(head) <= Cardinality(list)

Merge == /\ Gate /\ main' = head /\ list' = head /\ UNCHANGED head

Next == \/ \E c \in Claims : Fix(c) \/ Narrow(c)
        \/ Merge

\* No claim that was not already listed at the start ever lands on main failing.
NoNewNarrowing == main \subseteq Start
\* The list only shrinks.
ShrinkOnly == list \subseteq Start

Spec == Init /\ [][Next]_vars
====
