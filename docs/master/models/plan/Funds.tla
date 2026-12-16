---- MODULE Funds ----
\* Funds availability control for two roadmap items on one budget line (B16 section 6.3).
\* "Funded" is derived from balance facts on every read; Derived=FALSE stores it at allocation instead.
\* AcceptStale=TRUE lets a stale or stated balance pass the check.
EXTENDS Naturals
CONSTANTS Derived, AcceptStale
VARIABLES cash, fresh, origin, enc, stored, building, badStart
vars == <<cash, fresh, origin, enc, stored, building, badStart>>

Items == {"a", "b"}
Cost == [i \in Items |-> IF i = "a" THEN 3 ELSE 2]
Total == enc["a"] + enc["b"]
BalanceOk == AcceptStale \/ (fresh /\ origin = "original")
Covered == Total <= cash
FundedNow(i) == enc[i] > 0 /\ BalanceOk /\ Covered
Funded(i) == IF Derived THEN FundedNow(i) ELSE stored[i]

Init == /\ cash = 5 /\ fresh = TRUE /\ origin = "original"
        /\ enc = [i \in Items |-> 0] /\ stored = [i \in Items |-> FALSE]
        /\ building = {} /\ badStart = FALSE

Allocate(i) == /\ enc[i] = 0
               /\ BalanceOk
               /\ Total + Cost[i] <= cash
               /\ enc' = [enc EXCEPT ![i] = Cost[i]]
               /\ stored' = [stored EXCEPT ![i] = TRUE]
               /\ UNCHANGED <<cash, fresh, origin, building, badStart>>

Start(i) == /\ i \notin building
            /\ Funded(i)
            /\ building' = building \cup {i}
            \* history: was the start really covered by a fresh, original balance?
            /\ badStart' = (badStart \/ ~(fresh /\ origin = "original" /\ Covered))
            /\ UNCHANGED <<cash, fresh, origin, enc, stored>>

CashDrop == /\ cash > 0
            /\ cash' = cash - 1
            /\ UNCHANGED <<fresh, origin, enc, stored, building, badStart>>

GoStale == /\ fresh
           /\ fresh' = FALSE
           /\ UNCHANGED <<cash, origin, enc, stored, building, badStart>>

Refetch == /\ ~fresh
           /\ fresh' = TRUE /\ origin' = "original"
           /\ UNCHANGED <<cash, enc, stored, building, badStart>>

PersonStates == /\ origin' = "stated" /\ fresh' = TRUE
                /\ UNCHANGED <<cash, enc, stored, building, badStart>>

Next == \/ \E i \in Items : Allocate(i) \/ Start(i)
        \/ CashDrop \/ GoStale \/ Refetch \/ PersonStates
        \/ UNCHANGED vars

Spec == Init /\ [][Next]_vars

\* No project starts building unless a fresh balance fetched by Naive covered every encumbrance at that moment.
NoUncoveredStart == ~badStart
====
