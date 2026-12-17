---- MODULE Staleness ----
\* Gap 2: an output records the input version it was computed from.
\* Its state is derived on read; a change raises one re-run request.
EXTENDS Naturals
CONSTANTS MaxVer, VersionsOn, RequestOn
VARIABLES inVer, written, basedOn, storedState, requestOpen
vars == <<inVer, written, basedOn, storedState, requestOpen>>

Shown == IF ~written THEN "none"
         ELSE IF VersionsOn THEN (IF basedOn = inVer THEN "current" ELSE "stale")
         ELSE storedState

Init == /\ inVer = 1 /\ written = FALSE /\ basedOn = 0
        /\ storedState = "none" /\ requestOpen = FALSE

ChangeInput == /\ inVer < MaxVer
               /\ inVer' = inVer + 1
               /\ requestOpen' = (IF RequestOn /\ written THEN TRUE ELSE requestOpen)
               /\ UNCHANGED <<written, basedOn, storedState>>

Run == /\ (~written \/ requestOpen)
       /\ written' = TRUE /\ basedOn' = inVer
       /\ storedState' = "current" /\ requestOpen' = FALSE
       /\ UNCHANGED inVer

Idle == /\ inVer = MaxVer /\ ~requestOpen /\ UNCHANGED vars

Spec == Init /\ [][ChangeInput \/ Run \/ Idle]_vars

CurrentMeansFresh == Shown = "current" => basedOn = inVer
StaleHasRequest == Shown = "stale" => requestOpen
====
