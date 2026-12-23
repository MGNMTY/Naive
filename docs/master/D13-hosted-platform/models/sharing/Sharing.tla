---- MODULE Sharing ----
\* One business's sharing choice for one purpose, and the facts that leave under it (D13, reports across businesses).
\* The choice and the fact lines are on the business's own timeline. A relay sends each line to the reports store, which
\* sits outside every business. A message can be repeated, lost or late, and the store can be put back once to an
\* earlier point. A fact leaves when the relay sends it.
EXTENDS Naturals
CONSTANTS PersonOnly,   \* only a person turns sharing on or agrees to a new shape; an agent's attempt is held
          CheckAtSend,  \* the relay reads the choice again when it sends, not only when the line was written
          LineFirst,    \* only a line on the business's timeline is sent
          Marker,       \* removing the rows leaves a marker, and the store refuses a later fact under that choice
          Keyed,        \* the store keeps one row per choice and subject, however often a fact arrives
          AgreedShape,  \* a fact is written in the shape the person agreed to, not in the newest one
          RecheckStore  \* a store that was put back is read by nobody until every choice is checked again
Facts == {1, 2}
VARIABLES choice, by, agreed, shape, line, sends, wire, leftWhile, rows, marker, saved, store, restores
vars == <<choice, by, agreed, shape, line, sends, wire, leftWhile, rows, marker, saved, store, restores>>
None == [f \in Facts |-> 0]
Init == /\ choice = "none" /\ by = {} /\ agreed = 0 /\ shape = 1 /\ line = None /\ sends = None /\ wire = None
        /\ leftWhile = {} /\ rows = None /\ marker = FALSE /\ saved = None /\ store = "open" /\ restores = 0
Who == IF PersonOnly THEN {"person"} ELSE {"person", "agent"}
TurnOn(w) == /\ choice = "none" /\ choice' = "on" /\ by' = by \cup {w} /\ agreed' = shape
             /\ UNCHANGED <<shape, line, sends, wire, leftWhile, rows, marker, saved, store, restores>>
\* A new version of the fact's schema has a field the person has not seen.
NewShape == /\ shape = 1 /\ shape' = 2
            /\ UNCHANGED <<choice, by, agreed, line, sends, wire, leftWhile, rows, marker, saved, store, restores>>
AgreeShape(w) == /\ choice = "on" /\ agreed < shape /\ agreed' = shape /\ by' = by \cup {w}
                 /\ UNCHANGED <<choice, shape, line, sends, wire, leftWhile, rows, marker, saved, store, restores>>
\* The line holds the version of the shape it was written in.
Write(f) == /\ choice = "on" /\ line[f] = 0
            /\ line' = [line EXCEPT ![f] = IF AgreedShape THEN agreed ELSE shape]
            /\ UNCHANGED <<choice, by, agreed, shape, sends, wire, leftWhile, rows, marker, saved, store, restores>>
Send(f) == /\ choice # "none" /\ sends[f] < 2 /\ (LineFirst => line[f] > 0) /\ (CheckAtSend => choice = "on")
           /\ sends' = [sends EXCEPT ![f] = @ + 1] /\ wire' = [wire EXCEPT ![f] = @ + 1]
           /\ leftWhile' = leftWhile \cup {choice}
           /\ UNCHANGED <<choice, by, agreed, shape, line, rows, marker, saved, store, restores>>
Deliver(f) == /\ store = "open" /\ wire[f] > 0 /\ wire' = [wire EXCEPT ![f] = @ - 1]
              /\ rows' = IF marker THEN rows ELSE [rows EXCEPT ![f] = IF Keyed THEN 1 ELSE @ + 1]
              /\ UNCHANGED <<choice, by, agreed, shape, line, sends, leftWhile, marker, saved, store, restores>>
Lose(f) == /\ wire[f] > 0 /\ wire' = [wire EXCEPT ![f] = @ - 1]
           /\ UNCHANGED <<choice, by, agreed, shape, line, sends, leftWhile, rows, marker, saved, store, restores>>
Withdraw == /\ choice = "on" /\ choice' = "withdrawing"
            /\ UNCHANGED <<by, agreed, shape, line, sends, wire, leftWhile, rows, marker, saved, store, restores>>
\* The store writes the marker and deletes the rows in one transaction, then says so.
Remove == /\ store = "open" /\ choice = "withdrawing" /\ choice' = "withdrawn" /\ rows' = None /\ marker' = Marker
          /\ UNCHANGED <<by, agreed, shape, line, sends, wire, leftWhile, saved, store, restores>>
\* Any earlier point of the store can be put back for 30 days.
Point == /\ store = "open" /\ restores = 0 /\ saved' = rows
         /\ UNCHANGED <<choice, by, agreed, shape, line, sends, wire, leftWhile, rows, marker, store, restores>>
PutBack == /\ store = "open" /\ restores = 0 /\ restores' = 1 /\ rows' = saved /\ marker' = FALSE
           /\ store' = IF RecheckStore THEN "checking" ELSE "open"
           /\ UNCHANGED <<choice, by, agreed, shape, line, sends, wire, leftWhile, saved>>
Recheck == /\ store = "checking" /\ store' = "open"
           /\ rows' = (IF choice = "withdrawn" THEN None ELSE rows)
           /\ marker' = (Marker /\ choice = "withdrawn")
           /\ UNCHANGED <<choice, by, agreed, shape, line, sends, wire, leftWhile, saved, restores>>
Done == choice = "withdrawn" /\ store = "open" /\ UNCHANGED vars
Next == \/ \E w \in Who : TurnOn(w) \/ AgreeShape(w)
        \/ \E f \in Facts : Write(f) \/ Send(f) \/ Deliver(f) \/ Lose(f)
        \/ NewShape \/ Withdraw \/ Remove \/ Point \/ PutBack \/ Recheck \/ Done
Spec == Init /\ [][Next]_vars
\* Nobody but a person ever turned sharing on or widened it.
PersonDecides == by \subseteq {"person"}
\* No fact leaves once the person has withdrawn.
NothingLeavesAfterWithdrawal == leftWhile \subseteq {"on"}
\* Once the business is told that its rows are gone, a store that anyone can read holds none.
WithdrawnMeansGone == choice = "withdrawn" /\ store = "open" => rows = None
\* The business can see everything that left: whatever is on the way or held is a line on its own timeline.
EverythingIsOnTheTimeline == \A f \in Facts : wire[f] + rows[f] > 0 => line[f] > 0
\* A repeated delivery is counted once.
CountedOnce == \A f \in Facts : rows[f] <= 1
\* No fact carries a field its person did not agree to.
AgreedFieldsOnly == \A f \in Facts : line[f] <= agreed
====
