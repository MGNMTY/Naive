---- MODULE Realizes ----
\* The `realizes` edge (D14, EE-354): a module realizes the view that declares it. The module was built against
\* one version of the view and its edge pins that version. Propagation reads the edge by its rule row in
\* EDGE_RULES (packages/naive/src/platform/graph/propagate.ts): stale when the view's bytes moved past the pin,
\* orphaned when the view is no longer there.
\*
\* Two facts of the machine the rule has to live with. A view deleted from main is not read at all, so the
\* edge's `on` is a node nothing knows, which reads as stage "absent" with no version (`unknownNode`), never
\* "gone". And a node with no version never moves past a pin. Two configurable parts of the rule:
\*   OrphanStages  the stages of the view that raise `orphaned`
\*   AutoLink      TRUE when the edge re-pins itself to the view's new version (link "auto"); FALSE is
\*                 declared only: the pin moves only when a build declares it, with the code built against it.
EXTENDS Integers
CONSTANTS OrphanStages, AutoLink
MaxVer == 2
VARIABLES view, ver, pin, built
vars == <<view, ver, pin, built>>

Init == view = "live" /\ ver = 0 /\ pin = 0 /\ built = 0

\* The design changes: a pull request edits the view, or deletes it (or a retirement marks it gone).
EditView   == view = "live" /\ ver < MaxVer /\ ver' = ver + 1 /\ UNCHANGED <<view, pin, built>>
DeleteView == view = "live" /\ view' = "deleted" /\ UNCHANGED <<ver, pin, built>>
RetireView == view = "live" /\ view' = "retired" /\ UNCHANGED <<ver, pin, built>>
\* A build lands against the view as it is now and declares the new pin with it.
Build      == view = "live" /\ pin # ver /\ pin' = ver /\ built' = ver /\ UNCHANGED <<view, ver>>
\* Only with AutoLink: the edge follows the view on its own, and the code does not change.
AutoRepin  == AutoLink /\ view = "live" /\ pin # ver /\ pin' = ver /\ UNCHANGED <<view, ver, built>>
Done       == view # "live" /\ UNCHANGED vars

Next == EditView \/ DeleteView \/ RetireView \/ Build \/ AutoRepin \/ Done
Spec == Init /\ [][Next]_vars

\* What propagation reads of the view: its stage and its version.
Stage   == CASE view = "live" -> "done" [] view = "retired" -> "gone" [] view = "deleted" -> "absent"
Version == IF view = "deleted" THEN -1 ELSE ver        \* -1 is no version: a node nothing knows
\* The causes the rule row raises on the module.
Stale    == Version # -1 /\ Version # pin
Orphaned == Stage \in OrphanStages

\* Rules
\* Truthful: a module the edge leaves sound realizes a view that is there, built against the view as it is.
Truthful == (~Stale /\ ~Orphaned) => (view = "live" /\ built = ver)
\* NoFalseAlarm: a module the edge calls stale really was built against another version.
NoFalseAlarm == Stale => built # ver
====
