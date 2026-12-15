---- MODULE Roadmap ----
\* Roadmap state: an item covers one view; item 2 comes after item 1.
\* The view's stage moves forward, and can move back (a not-built line is added, or the view is re-opened).
EXTENDS Naturals
CONSTANTS Derived
Stages == <<"absent", "designed", "verified", "built", "done">>
VARIABLES view, stored
vars == <<view, stored>>

Rank(s) == CHOOSE i \in 1..5 : Stages[i] = s
ItemFromView(v) == IF v = "absent" THEN "undesigned" ELSE IF v = "designed" THEN "undesigned"
                   ELSE IF v = "verified" THEN "building" ELSE IF v = "built" THEN "built" ELSE "done"
Compute(i) == IF i = 2 /\ ItemFromView(view[1]) # "done" THEN "waiting" ELSE ItemFromView(view[i])
State(i) == IF Derived THEN Compute(i) ELSE stored[i]

Init == view = [i \in 1..2 |-> "absent"] /\ stored = [i \in 1..2 |-> Compute(i)]

Forward(i) == /\ Rank(view[i]) < 5
              /\ view' = [view EXCEPT ![i] = Stages[Rank(view[i]) + 1]]
              /\ stored' = [stored EXCEPT ![i] = ItemFromView(view'[i])]  \* stored: updated only for the item touched

Back(i) == /\ Rank(view[i]) > 3
           /\ view' = [view EXCEPT ![i] = "verified"]
           /\ stored' = [stored EXCEPT ![i] = ItemFromView(view'[i])]

Next == \E i \in 1..2 : Forward(i) \/ Back(i)
Spec == Init /\ [][Next]_vars

\* The roadmap never says done when the views it covers are not done, nor that item 2 is open while item 1 is not done.
Truthful == \A i \in 1..2 : State(i) = Compute(i)
====
