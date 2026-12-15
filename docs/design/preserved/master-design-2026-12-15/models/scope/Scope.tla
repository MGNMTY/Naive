---- MODULE Scope ----
\* A process run acquires a resource, waits on a person (suspends), resumes and uses it.
\* Mode "task": the resource is held in the task's per-attempt scope.
\* Mode "workflow": the resource is held in Workflow.scope (durable, closes at run completion).
EXTENDS Naturals
CONSTANT Mode
VARIABLES pc, res, releases
vars == <<pc, res, releases>>

Init == pc = "start" /\ res = "none" /\ releases = 0

Acquire == pc = "start" /\ pc' = "held" /\ res' = "open" /\ UNCHANGED releases

Suspend == pc = "held" /\ pc' = "waiting"
  /\ IF Mode = "task" THEN (res' = "released" /\ releases' = releases + 1)
                      ELSE UNCHANGED <<res, releases>>

Resume == pc = "waiting" /\ pc' = "resumed" /\ UNCHANGED <<res, releases>>

Use == pc = "resumed" /\ pc' = "used" /\ UNCHANGED <<res, releases>>

Complete == pc = "used" /\ pc' = "done"
  /\ IF res = "open" THEN (res' = "released" /\ releases' = releases + 1)
                     ELSE UNCHANGED <<res, releases>>

Next == Acquire \/ Suspend \/ Resume \/ Use \/ Complete \/ (pc = "done" /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars

\* Rule 1: a step that uses the resource after a wait finds it open.
UsedOpen == pc = "used" => res = "open"
\* Rule 2: released exactly once, and only at the end.
ReleasedOnce == releases <= 1
ReleasedAtEnd == pc = "done" => (res = "released" /\ releases = 1)
====
