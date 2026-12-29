------------------------------ MODULE Cut ------------------------------
\* A connection a person connects and then revokes while a worker's sandbox is running (C5 7.1). The
\* sandbox reaches what the policy it was given names. A sync works the policy out again and gives
\* it to the sandbox; the host can refuse it, and the sync can be killed between any two steps.
CONSTANTS Rechecks, FailsClosed, SaysFirst   \* Rechecks: a sync looks at sandboxes that already run; FailsClosed: a sandbox that cannot be given the narrower policy is deleted; SaysFirst: the log says a policy is on its way before it is given

VARIABLES
  st,      \* the connection: "declared" | "connected" | "revoked"
  box,     \* what the worker's sandbox reaches: "none" (no sandbox) | "less" | "tool"
  logged,  \* what the log says it was given: the same, or "giving"
  sync,    \* "idle" | "asked" | "said" | "given" | "refused" | "over"
  want,    \* the policy this sync worked out
  after,   \* this sync began after the revoke
  cut      \* a sync that began after the revoke has run to its end

vars == <<st, box, logged, sync, want, after, cut>>
Now == IF st = "connected" THEN "tool" ELSE "less"

Init == st = "declared" /\ box = "less" /\ logged = "less" /\ sync = "idle" /\ want = "none" /\ after = FALSE /\ cut = FALSE

Connect == st = "declared" /\ st' = "connected" /\ UNCHANGED <<box, logged, sync, want, after, cut>>
Revoke == st = "connected" /\ st' = "revoked" /\ UNCHANGED <<box, logged, sync, want, after, cut>>
Ask == /\ sync = "idle" /\ want' = Now /\ after' = (st = "revoked")
       /\ sync' = IF logged = Now \/ (logged # "none" /\ ~Rechecks /\ st = "revoked") THEN "over" ELSE "asked"
       /\ UNCHANGED <<st, box, logged, cut>>
Say == /\ sync = "asked" /\ sync' = "said" /\ logged' = IF SaysFirst THEN "giving" ELSE logged
       /\ UNCHANGED <<st, box, want, after, cut>>
Give == sync = "said" /\ box' = want /\ sync' = "given" /\ UNCHANGED <<st, logged, want, after, cut>>
Refuse == sync = "said" /\ sync' = "refused" /\ UNCHANGED <<st, box, logged, want, after, cut>>
Log == sync = "given" /\ logged' = want /\ sync' = "over" /\ UNCHANGED <<st, box, want, after, cut>>
\* Refused: a sandbox that the log says may reach a tool the new policy does not name is deleted.
Close == /\ sync = "refused" /\ sync' = "over"
         /\ IF FailsClosed /\ want = "less" /\ logged # "less" THEN box' = "none" /\ logged' = "none" ELSE UNCHANGED <<box, logged>>
         /\ UNCHANGED <<st, want, after, cut>>
Die == sync \in {"asked", "said", "given", "refused"} /\ sync' = "idle" /\ UNCHANGED <<st, box, logged, want, after, cut>>
End == sync = "over" /\ sync' = "idle" /\ cut' = (cut \/ after) /\ UNCHANGED <<st, box, logged, want, after>>

Next == Connect \/ Revoke \/ Ask \/ Say \/ Give \/ Refuse \/ Log \/ Close \/ Die \/ End
Spec == Init /\ [][Next]_vars

\* Once a sync that began after the revoke has run to its end, no running sandbox reaches the tool.
UsedOnlyWhenConnected == cut => box # "tool"
=============================================================================
