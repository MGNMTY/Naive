---- MODULE StateTold ----
\* One change, from its first push to two nights after it landed, and who is told where its build stands (EE-796).
\* REPORTS: a state that can't be worked out is said to be unknown, and stops nothing. AFTER: the health run tells it
\* again once the change has landed. KEPT: the history is read from what GitHub kept, not from a log each copy writes.
EXTENDS Naturals
CONSTANTS REPORTS, AFTER, KEPT, MAX
Copies == {"one", "other"}
VARIABLES good, verdict, landed, told, nights, moved, asked, history
vars == <<good, verdict, landed, told, nights, moved, asked, history>>

Init == /\ good \in BOOLEAN /\ verdict = "none" /\ landed = FALSE /\ told = FALSE /\ nights = 0
        /\ moved = 1 /\ asked = [c \in Copies |-> 0] /\ history = [c \in Copies |-> {}]

\* The preflight judges the change by its gates. Working out the state may fail, for one because git can't be read.
Judge == /\ ~landed /\ \E readable \in BOOLEAN : verdict' = (IF good /\ (REPORTS \/ readable) THEN "ready" ELSE "refused")
         /\ UNCHANGED <<good, landed, told, nights, moved, asked, history>>
Push == /\ ~landed /\ moved < MAX /\ good' \in BOOLEAN /\ verdict' = "none" /\ moved' = moved + 1
        /\ UNCHANGED <<landed, told, nights, asked, history>>
Land == /\ ~landed /\ verdict = "ready" /\ landed' = TRUE /\ moved' = moved + 1
        /\ UNCHANGED <<good, verdict, told, nights, asked, history>>
\* A night can be missed once. What landed is told for two nights.
Night == /\ landed /\ nights < 2 /\ nights' = nights + 1 /\ \E runs \in BOOLEAN : (runs \/ nights = 0) /\ told' = (told \/ (AFTER /\ runs))
         /\ UNCHANGED <<good, verdict, landed, moved, asked, history>>
Ask(c) == /\ asked' = [asked EXCEPT ![c] = moved]
          /\ history' = [history EXCEPT ![c] = IF KEPT THEN 1..moved ELSE @ \cup {moved}]
          /\ UNCHANGED <<good, verdict, landed, told, nights, moved>>
Next == Judge \/ Push \/ Land \/ Night \/ (\E c \in Copies : Ask(c))

TellingStopsNothing == verdict # "none" => (verdict = "ready") = good
LandedIsTold == nights = 2 => told
OneHistory == asked["one"] = asked["other"] => history["one"] = history["other"]
Spec == Init /\ [][Next]_vars
====
