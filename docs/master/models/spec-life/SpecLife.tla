---- MODULE SpecLife ----
\* One build's spec and the view it slices. Torian 2026-12-16 22:48Z: once a build is done, its spec is deleted and
\* the code (with its README) is the source of truth. A spec must also never be built against an old view.
\* SameMerge = TRUE: the build's merge deletes the spec in the same commit. FALSE: a later cleanup PR deletes it.
\* PinCheck = TRUE: preflight refuses a build whose spec names an older view version than main's.
EXTENDS Naturals
CONSTANTS SameMerge, PinCheck
VARIABLES view, specPin, spec, merged, builtOnOld
vars == <<view, specPin, spec, merged, builtOnOld>>

Init == view = 1 /\ specPin = 0 /\ spec = "none" /\ merged = FALSE /\ builtOnOld = FALSE

Write   == spec = "none" /\ ~merged /\ spec' = "agreed" /\ specPin' = view /\ UNCHANGED <<view, merged, builtOnOld>>
Refresh == spec = "agreed" /\ specPin # view /\ specPin' = view /\ UNCHANGED <<view, spec, merged, builtOnOld>>
ViewMoves == view < 3 /\ view' = view + 1 /\ UNCHANGED <<specPin, spec, merged, builtOnOld>>
Merge == /\ spec = "agreed" /\ ~merged
         /\ (~PinCheck \/ specPin = view)
         /\ merged' = TRUE
         /\ builtOnOld' = (specPin # view)
         /\ spec' = IF SameMerge THEN "none" ELSE "agreed"
         /\ UNCHANGED <<view, specPin>>
Cleanup == merged /\ spec = "agreed" /\ spec' = "none" /\ UNCHANGED <<view, specPin, merged, builtOnOld>>

Next == Write \/ Refresh \/ ViewMoves \/ Merge \/ Cleanup
Spec == Init /\ [][Next]_vars

\* Main never holds a spec for a merged build, and no build lands on a view version its spec didn't read.
NoSpecAfterBuild == merged => spec = "none"
NoBuildOnOldView == ~builtOnOld
Safe == NoSpecAfterBuild /\ NoBuildOnOldView
====
