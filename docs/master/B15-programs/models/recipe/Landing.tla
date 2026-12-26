---- MODULE Landing ----
\* One landing on recipes/<pattern>, write by write (packages/naive/src/router/recipe-landing.ts), with a process that can
\* be killed between any two of them and a second process that wants the same pattern. Recipe.tla takes a landing as one
\* step; this model is why it may.
\*
\* A process holds the pattern's lock, reads the log to see what the plan has left, scores a candidate, and lands it:
\* the recipe file first, then the log line that spends the budget. Fixes names the two repairs:
\*   "journal"  the landing is written down before it starts, and whoever holds the lock next finishes it first
\*   "steal"    a dead holder's lock is taken over only if it is still the lock that was judged dead; without it a
\*              process removes whatever lock is there by then, a live one's too
\* Landing.cfg has both. LandingNoJournal.cfg and LandingAnyLock.cfg leave one out each, the route before that repair.
EXTENDS Naturals, FiniteSets

CONSTANTS Procs, Budget, Fixes

None == "none"

VARIABLES
  lock,     \* who holds the lock file: None or a process (a dead process's lock stays)
  pc,       \* where each process is
  judged,   \* the holder each process judged dead before it took the lock away
  journal,  \* the landing written down: none, begun (not live yet) or live
  file,     \* how many candidates went live
  line,     \* how many of them the log holds
  scored    \* how many checks were scored and landed or answered

vars == <<lock, pc, judged, journal, file, line, scored>>

Init == /\ lock = None /\ pc = [p \in Procs |-> "idle"] /\ judged = [p \in Procs |-> None]
        /\ journal = "none" /\ file = 0 /\ line = 0 /\ scored = 0

Go(p, at) == pc' = [pc EXCEPT ![p] = at]

Take(p) == /\ pc[p] = "idle" /\ lock = None /\ lock' = p /\ Go(p, "locked")
           /\ UNCHANGED <<judged, journal, file, line, scored>>

\* The lock's holder is dead. Judging it and removing it are two steps, so another process can take over in between.
Judge(p) == /\ pc[p] = "idle" /\ lock # None /\ pc[lock] = "dead" /\ judged' = [judged EXCEPT ![p] = lock] /\ Go(p, "judged")
            /\ UNCHANGED <<lock, journal, file, line, scored>>
Remove(p) == /\ pc[p] = "judged" /\ Go(p, "idle") /\ judged' = [judged EXCEPT ![p] = None]
             /\ lock' = (IF "steal" \in Fixes /\ lock # judged[p] THEN lock ELSE None)
             /\ UNCHANGED <<journal, file, line, scored>>

\* A landing left behind is finished before the log is read.
Finish(p) == /\ pc[p] = "locked" /\ journal # "none" /\ journal' = "none"
             /\ file' = (IF journal = "begun" THEN file + 1 ELSE file) /\ line' = file'
             /\ scored' = (IF journal = "begun" THEN scored + 1 ELSE scored)
             /\ UNCHANGED <<lock, pc, judged>>
Score(p) == /\ pc[p] = "locked" /\ journal = "none" /\ line < Budget /\ Go(p, "scored")
            /\ UNCHANGED <<lock, judged, journal, file, line, scored>>
Refuse(p) == /\ pc[p] = "locked" /\ journal = "none" /\ line >= Budget /\ Go(p, "leaving")
             /\ UNCHANGED <<lock, judged, journal, file, line, scored>>
WriteDown(p) == /\ pc[p] = "scored" /\ Go(p, "written") /\ journal' = (IF "journal" \in Fixes THEN "begun" ELSE "none")
                /\ UNCHANGED <<lock, judged, file, line, scored>>
GoLive(p) == /\ pc[p] = "written" /\ file' = file + 1 /\ scored' = scored + 1 /\ Go(p, "live")
             /\ journal' = (IF "journal" \in Fixes THEN "live" ELSE "none")
             /\ UNCHANGED <<lock, judged, line>>
Log(p) == /\ pc[p] = "live" /\ line' = line + 1 /\ journal' = "none" /\ Go(p, "leaving")
          /\ UNCHANGED <<lock, judged, file, scored>>
Leave(p) == /\ pc[p] = "leaving" /\ lock' = None /\ Go(p, "idle")
            /\ UNCHANGED <<judged, journal, file, line, scored>>

\* SIGKILL, at any point while it holds the lock. The lock file stays behind.
Die(p) == /\ pc[p] \in {"locked", "scored", "written", "live", "leaving"} /\ Go(p, "dead")
          /\ UNCHANGED <<lock, judged, journal, file, line, scored>>

Next == \E p \in Procs : Take(p) \/ Judge(p) \/ Remove(p) \/ Finish(p) \/ Score(p) \/ Refuse(p) \/ WriteDown(p) \/ GoLive(p) \/ Log(p) \/ Leave(p) \/ Die(p)

Spec == Init /\ [][Next]_vars

\* Rules
\* No more candidates are checked than the plan allows, whoever dies and whoever races.
BudgetsHold == scored <= Budget
\* Two living processes never both work under the lock.
OneAtATime == Cardinality({p \in Procs : pc[p] \in {"locked", "scored", "written", "live"}}) <= 1
\* Once nobody is landing and nothing is left to finish, every candidate that went live has its line.
EveryLiveRecipeIsLogged == (journal = "none" /\ \A p \in Procs : pc[p] \notin {"live"}) => line = file
====
