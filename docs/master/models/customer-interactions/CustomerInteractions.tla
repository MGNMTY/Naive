---- MODULE CustomerInteractions ----
\* Which function owns each interaction with one customer, by the
\* relationship's state (C3) and by what was delivered.
\* Scope: "delivery" = 6.0 owns interactions about delivered products and
\* services in any relationship state; "current" = 6.0 owns them only while
\* the relationship is committed (APQC's wording: "current customers").
\* WinBack: an element exists that re-engages former or inactive customers.
EXTENDS Naturals
CONSTANTS Scope, WinBack

Kinds == {"presale","support","warranty","recall","collection","winback"}
Rel == {"prospect","committed","ended"}

VARIABLES rel, delivered, overdue, inactive, pending
vars == <<rel, delivered, overdue, inactive, pending>>

Init == /\ rel = "prospect" /\ delivered = FALSE /\ overdue = FALSE
        /\ inactive = FALSE /\ pending = {}

Owner(k) ==
  CASE k = "presale" -> "3.5.1"
    [] k = "collection" -> "9.2.4"
    [] k = "winback" -> (IF WinBack THEN "3.5.2.N1" ELSE "none")
    [] k \in {"support","warranty","recall"} ->
         (IF Scope = "delivery" THEN (IF delivered THEN "6.0" ELSE "none")
          ELSE (IF rel = "committed" THEN "6.0" ELSE "none"))

\* A sale commits the relationship and delivers (person act through the door).
Buy == /\ rel = "prospect" /\ rel' = "committed" /\ delivered' = TRUE
       /\ UNCHANGED <<overdue, inactive, pending>>
\* A further purchase by a committed customer clears inactivity.
Repeat == /\ rel = "committed" /\ inactive' = FALSE /\ delivered' = TRUE
          /\ UNCHANGED <<rel, overdue, pending>>
\* No purchase within the window: a cause on the node, not a state (C3).
GoQuiet == /\ rel = "committed" /\ ~inactive /\ inactive' = TRUE
           /\ UNCHANGED <<rel, delivered, overdue, pending>>
\* An invoice passes its due date: a state of the receivable, not the customer.
Late == /\ delivered /\ ~overdue /\ overdue' = TRUE /\ UNCHANGED <<rel, delivered, inactive, pending>>
Pay == /\ overdue /\ overdue' = FALSE /\ UNCHANGED <<rel, delivered, inactive, pending>>
\* A person ends the relationship; ended stays ended (C3 EndedStays).
End == /\ rel = "committed" /\ rel' = "ended" /\ UNCHANGED <<delivered, overdue, inactive, pending>>

Possible(k) ==
  CASE k = "presale" -> rel = "prospect"
    [] k = "collection" -> overdue
    [] k = "winback" -> rel = "ended" \/ (rel = "committed" /\ inactive)
    [] OTHER -> delivered

Raise(k) == /\ k \notin pending /\ Possible(k) /\ pending' = pending \cup {k}
            /\ UNCHANGED <<rel, delivered, overdue, inactive>>
Handle(k) == /\ k \in pending /\ Owner(k) # "none" /\ pending' = pending \ {k}
             /\ UNCHANGED <<rel, delivered, overdue, inactive>>

Next == Buy \/ Repeat \/ GoQuiet \/ Late \/ Pay \/ End
        \/ \E k \in Kinds : Raise(k) \/ Handle(k)
Spec == Init /\ [][Next]_vars

\* Every interaction a customer can raise has exactly one owning element.
EveryInteractionOwned == \A k \in pending : Owner(k) # "none"
TypeOK == rel \in Rel /\ pending \subseteq Kinds
====
