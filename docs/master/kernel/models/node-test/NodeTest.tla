---- MODULE NodeTest ----
\* The node test (what makes something a node) and the six ways it can be wrong.
\* Mode picks the design or one bug: nameonly (find stateful things by field name),
\* countonly (shrink-only list compared by count), kindchange (a thing changes kind),
\* noinhere (a role does not depend on its bearer), pathid (identity is the file path),
\* unreadends (a node ends when its last reader goes).
EXTENDS Naturals, FiniteSets
CONSTANTS Mode

Things == {"s", "l"}                \* s has a field named status; l has one named level
Named  == [t \in Things |-> t = "s"]
Base   == {"x"}                     \* x is on today's exception list
All    == Things \cup Base

VARIABLES facts, form, merged, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live
vars == <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live>>

Init ==
  /\ facts = [t \in All |-> IF t \in Base THEN 2 ELSE 0]
  /\ form = [t \in All |-> IF t \in Base THEN "listed" ELSE "none"]
  /\ merged = [t \in All |-> TRUE]
  /\ listed = Base
  /\ pkind = "party" /\ hist = [k \in {"party", "customer"} |-> 0] /\ pfacts = 0
  /\ alive = TRUE /\ role = TRUE
  /\ copies = 1 /\ nodes = 1 /\ retired = FALSE
  /\ read = TRUE /\ live = TRUE

\* ---- detection and the merge gate
Seen(t) == IF Mode = "nameonly" THEN Named[t] /\ facts[t] >= 2 ELSE facts[t] >= 2
MayList(t) == IF Mode = "countonly" THEN Cardinality(listed \cup {t}) <= Cardinality(Base) ELSE t \in Base
Write(t) == /\ t \in Things /\ facts[t] < 2
            /\ facts' = [facts EXCEPT ![t] = @ + 1] /\ merged' = [merged EXCEPT ![t] = FALSE]
            /\ UNCHANGED <<form, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live>>
AddKind(t) == /\ form[t] # "node" /\ form' = [form EXCEPT ![t] = "node"]
              /\ listed' = listed \ {t}
              /\ UNCHANGED <<facts, merged, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live>>
List(t) == /\ form[t] = "none" /\ MayList(t)
           /\ form' = [form EXCEPT ![t] = "listed"] /\ listed' = listed \cup {t}
           /\ UNCHANGED <<facts, merged, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live>>
Merge(t) == /\ ~merged[t] /\ (Seen(t) => form[t] \in {"node", "listed"})
            /\ merged' = [merged EXCEPT ![t] = TRUE]
            /\ UNCHANGED <<facts, form, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired, read, live>>

\* ---- rigid kinds: a party that becomes a customer
PartyEvent == /\ pfacts < 2 /\ pfacts' = pfacts + 1 /\ hist' = [hist EXCEPT ![pkind] = @ + 1]
              /\ UNCHANGED <<facts, form, merged, listed, pkind, alive, role, copies, nodes, retired, read, live>>
BecomeCustomer == /\ pkind = "party" /\ pfacts >= 1 /\ pfacts < 2
                  /\ IF Mode = "kindchange"
                     THEN /\ pkind' = "customer" /\ UNCHANGED <<hist, pfacts, read, live>>
                     ELSE /\ pfacts' = pfacts + 1 /\ hist' = [hist EXCEPT ![pkind] = @ + 1] /\ UNCHANGED pkind
                  /\ UNCHANGED <<facts, form, merged, listed, alive, role, copies, nodes, retired, read, live>>

\* ---- dependent existence: a role inheres in a person
PersonLeaves == /\ alive /\ alive' = FALSE
                /\ role' = IF Mode = "noinhere" THEN role ELSE FALSE
                /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, copies, nodes, retired, read, live>>

\* ---- information and its copies
Export == /\ copies < 2 /\ copies' = copies + 1
          /\ nodes' = IF Mode = "pathid" THEN nodes + 1 ELSE nodes
          /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, retired, read, live>>
DeleteCopy == /\ copies > 0 /\ copies' = copies - 1
              /\ nodes' = IF Mode = "pathid" THEN (IF nodes > 0 THEN nodes - 1 ELSE 0) ELSE nodes
              /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, retired, read, live>>
Retire == /\ ~retired /\ retired' = TRUE /\ nodes' = 0 /\ live' = FALSE
          /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, copies, read>>

\* ---- a thing nothing reads any more: it stays a node until a person retires it
LastReaderGoes == /\ read /\ read' = FALSE
                  /\ live' = IF Mode = "unreadends" THEN FALSE ELSE live
                  /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired>>
ReaderReturns == /\ ~read /\ read' = TRUE
                 /\ UNCHANGED <<facts, form, merged, listed, pkind, hist, pfacts, alive, role, copies, nodes, retired, live>>

Done == UNCHANGED vars

Next == \/ \E t \in All : Write(t) \/ AddKind(t) \/ List(t) \/ Merge(t)
        \/ PartyEvent \/ BecomeCustomer \/ PersonLeaves \/ Export \/ DeleteCopy \/ Retire \/ LastReaderGoes \/ ReaderReturns \/ Done

Spec == Init /\ [][Next]_vars

\* ---- the rules Torian agreed (10:22Z and 10:32Z)
\* Every thing with two different facts on record is a node, or was on today's list.
Covered == \A t \in All : (merged[t] /\ facts[t] >= 2) => form[t] \in {"node", "listed"}
\* The exception list only loses keys; a new key never swaps in for a fixed one.
NoNewException == listed \subseteq Base
\* A node's history stays under one id, because its kind never changes.
HistoryKept == hist[pkind] = pfacts
\* A role never outlives the person it inheres in.
DependentEnds == role => alive
\* One piece of information is one node however many copies exist, until a person retires it.
OneNode == nodes = IF retired THEN 0 ELSE 1
\* A node ends only when a person retires it, never because nothing reads it.
OnlyRetireEnds == live = ~retired
====
