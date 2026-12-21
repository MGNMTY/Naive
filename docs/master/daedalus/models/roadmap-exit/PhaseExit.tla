---- MODULE PhaseExit ----
\* One phase of one product in the master roadmap (D12, EE-418). Its items finish and reopen, the evidence behind each
\* exit row holds or regresses, the uses edges between items change, and a person may sign a pin that puts one item
\* first. A phase is done only when every item is done AND every exit row's evidence holds. The order inside the phase
\* is derived from the uses edges (the item most others depend on comes first) unless a signed pin overrides it.
\* Bugs names the guards a sloppy design leaves out; the design config sets Bugs = {} and every rule holds.
EXTENDS Naturals, FiniteSets

CONSTANTS Items, Rows, Bugs, MaxSteps

VARIABLES done, evidence, uses, pin, signed, shown, steps
vars == <<done, evidence, uses, pin, signed, shown, steps>>

Bug(b) == b \in Bugs

\* Dependents of i: the items that declare a uses edge to it.
Dependents(i, u) == Cardinality({j \in Items : <<j, i>> \in u})

\* The derived first place: a signed pin, else every item with the most dependents.
First(u, p, s) ==
  IF p # "none" /\ (s \/ Bug("UnsignedPin")) THEN {p}
  ELSE {i \in Items : \A j \in Items : Dependents(i, u) >= Dependents(j, u)}

\* Phase done: items done, and every exit row's evidence holds (unless the exit check is left out).
PhaseDone == /\ \A i \in Items : done[i]
             /\ (Bug("NoExitCheck") \/ \A r \in Rows : evidence[r])

Init == /\ done = [i \in Items |-> FALSE]
        /\ evidence = [r \in Rows |-> FALSE]
        /\ uses = {}
        /\ pin = "none"
        /\ signed = FALSE
        /\ shown = First({}, "none", FALSE)
        /\ steps = 0

Step == steps < MaxSteps /\ steps' = steps + 1

\* What the reader shows after a change: derived on every read, or (StoredRank) kept from the last item change.
Shown(u, p, s, itemChanged) ==
  IF Bug("StoredRank") /\ ~itemChanged THEN shown ELSE First(u, p, s)

Finish(i) == /\ Step /\ ~done[i] /\ done' = [done EXCEPT ![i] = TRUE]
             /\ shown' = Shown(uses, pin, signed, TRUE)
             /\ UNCHANGED <<evidence, uses, pin, signed>>
Reopen(i) == /\ Step /\ done[i] /\ done' = [done EXCEPT ![i] = FALSE]
             /\ shown' = Shown(uses, pin, signed, TRUE)
             /\ UNCHANGED <<evidence, uses, pin, signed>>
Holds(r) == /\ Step /\ ~evidence[r] /\ evidence' = [evidence EXCEPT ![r] = TRUE]
            /\ UNCHANGED <<done, uses, pin, signed, shown>>
Regress(r) == /\ Step /\ evidence[r] /\ evidence' = [evidence EXCEPT ![r] = FALSE]
              /\ UNCHANGED <<done, uses, pin, signed, shown>>
AddUse(a, b) == /\ Step /\ a # b /\ <<a, b>> \notin uses /\ uses' = uses \cup {<<a, b>>}
                /\ shown' = Shown(uses', pin, signed, FALSE)
                /\ UNCHANGED <<done, evidence, pin, signed>>
DropUse(a, b) == /\ Step /\ <<a, b>> \in uses /\ uses' = uses \ {<<a, b>>}
                 /\ shown' = Shown(uses', pin, signed, FALSE)
                 /\ UNCHANGED <<done, evidence, pin, signed>>
\* An agent proposes a pin; only a person signs it.
Propose(i) == /\ Step /\ pin = "none" /\ pin' = i /\ signed' = FALSE
              /\ shown' = Shown(uses, i, FALSE, FALSE)
              /\ UNCHANGED <<done, evidence, uses>>
Sign == /\ Step /\ pin # "none" /\ ~signed /\ signed' = TRUE
        /\ shown' = Shown(uses, pin, TRUE, FALSE)
        /\ UNCHANGED <<done, evidence, uses, pin>>

Next == \/ \E i \in Items : Finish(i) \/ Reopen(i) \/ Propose(i)
        \/ \E r \in Rows : Holds(r) \/ Regress(r)
        \/ \E a, b \in Items : AddUse(a, b) \/ DropUse(a, b)
        \/ Sign
        \/ (steps = MaxSteps /\ UNCHANGED vars)

Spec == Init /\ [][Next]_vars

TypeOK == /\ done \in [Items -> BOOLEAN] /\ evidence \in [Rows -> BOOLEAN]
          /\ uses \subseteq Items \X Items /\ pin \in Items \cup {"none"} /\ signed \in BOOLEAN

\* Done means shown: a phase reads done only when its items are done and every exit row's evidence holds now.
ExitHolds == PhaseDone => \A r \in Rows : evidence[r]
\* The order shown is the order the current uses edges and signed pins give.
RankFresh == shown = First(uses, pin, signed)
\* Only a signed pin moves an item ahead of the computed order.
PinSigned == (pin # "none" /\ ~signed) => shown = First(uses, "none", FALSE)
====
