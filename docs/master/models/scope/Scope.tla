---- MODULE Scope ----
\* A process run acquires a resource, waits on a person (suspends), resumes and uses it.
\* On the vendored cluster engine (effect@4.2.1, cluster/ClusterWorkflowEngine.ts) a suspended run's
\* Workflow.scope is kept only by its in-memory activation. When the activation ends (the entity is idle,
\* 1 minute by default, or its shard moves) closeRuns releases it as abandoned, and the wake replays the body.
\* Mode "attempt": held in the task's per-attempt scope, released when the attempt ends at the wait.
\* Mode "once":    acquired once (inside a memoized Activity, or in Workflow.scope on the belief that it
\*                 lasts the whole run); the replay does not acquire it again.
\* Mode "replay":  acquired in the process body outside any Activity, so every replay acquires it again.
\* Release work that must happen once is a Workflow.addFinalizer, which runs at completion and is skipped
\* when an activation is abandoned.
EXTENDS Naturals
CONSTANT Mode
VARIABLES pc, cur, open, finals
vars == <<pc, cur, open, finals>>

Init == pc = "start" /\ cur = "none" /\ open = 0 /\ finals = 0

Acquire == pc = "start" /\ pc' = "held" /\ cur' = "open" /\ open' = open + 1 /\ UNCHANGED finals

Suspend == pc = "held" /\ pc' = "waiting" /\ UNCHANGED finals
  /\ IF Mode = "attempt" THEN (cur' = "released" /\ open' = open - 1)
                         ELSE UNCHANGED <<cur, open>>

\* The activation ends while the run waits: every retained scope closes, no durable finalizer runs.
ActivationEnds == pc = "waiting" /\ open > 0 /\ open' = 0 /\ cur' = "released" /\ UNCHANGED <<pc, finals>>

\* The wake replays the body from the journal.
Resume == pc = "waiting" /\ pc' = "resumed" /\ UNCHANGED finals
  /\ IF Mode = "replay" THEN (cur' = "open" /\ open' = open + 1)
                        ELSE UNCHANGED <<cur, open>>

Use == pc = "resumed" /\ pc' = "used" /\ UNCHANGED <<cur, open, finals>>

\* The run completes: its scopes close, and the durable finalizer runs once.
Complete == pc = "used" /\ pc' = "done" /\ open' = 0 /\ cur' = "released" /\ finals' = finals + 1

Next == Acquire \/ Suspend \/ ActivationEnds \/ Resume \/ Use \/ Complete \/ (pc = "done" /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars

\* Rule 1: a step that uses the resource after a wait finds it open.
UsedOpen == pc = "used" => cur = "open"
\* Rule 2: nothing is left open when the run ends.
NoLeak == pc = "done" => open = 0
\* Rule 3: release work that must happen once happens once, at the end.
FinalizedOnce == finals <= 1 /\ (pc = "done" => finals = 1)
====
