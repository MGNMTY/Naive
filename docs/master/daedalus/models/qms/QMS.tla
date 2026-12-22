---- MODULE QMS ----
\* One change on its way to main through four stations, in Daedalus's quality management system.
\* A defect is a nonconformity. It is either one a criterion's check finds in the change itself ("own"),
\* or one that appears only against a newer main ("skew"). Parity, FreshMain and Andon are the guards
\* the design adds; each bug config turns one off.
EXTENDS Naturals

CONSTANTS Parity, FreshMain, Andon, MaxPushes

VARIABLES stage, defect, atPush, caughtAt, mainRed, mainMoved, mergedWhileRed, pushes

vars == <<stage, defect, atPush, caughtAt, mainRed, mainMoved, mergedWhileRed, pushes>>

Init ==
  /\ stage = "editing"
  /\ defect \in {"none", "own", "skew"}
  /\ atPush = "none"
  /\ caughtAt = "nowhere"
  /\ mainRed = FALSE
  /\ mainMoved = FALSE
  /\ mergedWhileRed = FALSE
  /\ pushes = 0

\* The author runs the local station. With parity it runs every check CI runs for an "own" defect;
\* with a fresh main it also sees "skew" that main already holds.
LocalCheckFinds ==
  /\ stage = "editing"
  /\ \/ (defect = "own" /\ Parity)
     \/ (defect = "skew" /\ FreshMain)
  /\ caughtAt' = "local"
  /\ defect' = "none"
  /\ UNCHANGED <<stage, atPush, mainRed, mainMoved, mergedWhileRed, pushes>>

Push ==
  /\ stage = "editing"
  /\ ~((defect = "own" /\ Parity) \/ (defect = "skew" /\ FreshMain))
  /\ pushes < MaxPushes
  /\ stage' = "pr"
  /\ atPush' = IF pushes = 0 THEN defect ELSE atPush
  /\ pushes' = pushes + 1
  /\ UNCHANGED <<defect, caughtAt, mainRed, mainMoved, mergedWhileRed>>

\* Main moves under an open pull request: a skew defect may appear that nobody could have seen before the push.
MainMoves ==
  /\ stage \in {"pr", "queue"}
  /\ ~mainMoved
  /\ mainMoved' = TRUE
  /\ defect' \in {defect, "late-skew"}
  /\ UNCHANGED <<stage, atPush, caughtAt, mainRed, mergedWhileRed, pushes>>

CICatches ==
  /\ stage = "pr"
  /\ defect /= "none"
  /\ caughtAt' = IF caughtAt = "nowhere" THEN "ci" ELSE caughtAt
  /\ stage' = "editing"
  /\ defect' = "none"
  /\ UNCHANGED <<atPush, mainRed, mainMoved, mergedWhileRed, pushes>>

CIPasses ==
  /\ stage = "pr" /\ defect = "none"
  /\ stage' = "queue"
  /\ UNCHANGED <<defect, atPush, caughtAt, mainRed, mainMoved, mergedWhileRed, pushes>>

QueueCatches ==
  /\ stage = "queue" /\ defect /= "none"
  /\ caughtAt' = IF caughtAt = "nowhere" THEN "queue" ELSE caughtAt
  /\ stage' = "editing"
  /\ defect' = "none"
  /\ UNCHANGED <<atPush, mainRed, mainMoved, mergedWhileRed, pushes>>

\* Something outside this change turns main red (a flaky step, another merge).
MainTurnsRed ==
  /\ ~mainRed /\ stage /= "main"
  /\ mainRed' = TRUE
  /\ UNCHANGED <<stage, defect, atPush, caughtAt, mainMoved, mergedWhileRed, pushes>>

MainFixed ==
  /\ mainRed
  /\ mainRed' = FALSE
  /\ UNCHANGED <<stage, defect, atPush, caughtAt, mainMoved, mergedWhileRed, pushes>>

\* The andon: with it, the queue holds while main is red.
Merge ==
  /\ stage = "queue" /\ defect = "none"
  /\ (Andon => ~mainRed)
  /\ stage' = "main"
  /\ mergedWhileRed' = mainRed
  /\ UNCHANGED <<defect, atPush, caughtAt, mainRed, mainMoved, pushes>>

Done == stage = "main" /\ UNCHANGED vars

Next == LocalCheckFinds \/ Push \/ MainMoves \/ CICatches \/ CIPasses \/ QueueCatches
        \/ MainTurnsRed \/ MainFixed \/ Merge \/ Done

Spec == Init /\ [][Next]_vars

\* Right first time: a defect the change held when it was first pushed is never found after the push.
RightFirstTime == ~(atPush /= "none" /\ caughtAt \in {"ci", "queue"})
\* The andon: nothing merges while main is red.
NoMergeWhileRed == ~mergedWhileRed
\* Nothing defective reaches main.
CleanMain == stage = "main" => defect = "none"
====
