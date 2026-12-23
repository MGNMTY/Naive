---- MODULE Cancel ----
\* A program runs steps for a node; each step may do a side effect. A person cancels the node: the
\* admitted cancel event moves the program's run node to `cancelling`. From then on no new step starts
\* (the program checks its run's state at every step boundary, which is a durable activity read).
\* A step already in flight finishes or its outcome is reconciled; it is never abandoned as unknown.
\* Then each finished reversible step is compensated, newest first, and the run ends `cancelled`.
\* An irreversible step that finished stays done, and the cancelled run lists it.
\* Step 1 is reversible (compensate exists); step 2 is irreversible.
\* CHECK = FALSE: the program does not read its run's state at the step boundary.
\* COMPENSATE = FALSE: cancel ends without undoing finished reversible steps.
EXTENDS Naturals
CONSTANTS CHECK, COMPENSATE
Steps == {1, 2}
Reversible == {1}
VARIABLES run, step, done, undone, startedAfterCancel
vars == <<run, step, done, undone, startedAfterCancel>>
Init == run = "running" /\ step = 0 /\ done = {} /\ undone = {} /\ startedAfterCancel = FALSE

\* Start the next step at a boundary. With CHECK the boundary reads the run's state.
Start == step = 0 /\ (\E s \in Steps : s \notin done /\ (\A p \in Steps : p < s => p \in done))
  /\ (CHECK => run = "running") /\ run \in {"running", "cancelling"}
  /\ step' = (CHOOSE s \in Steps : s \notin done /\ (\A p \in Steps : p < s => p \in done))
  /\ startedAfterCancel' = (startedAfterCancel \/ run = "cancelling")
  /\ UNCHANGED <<run, done, undone>>
Finish == step # 0 /\ done' = done \cup {step} /\ step' = 0 /\ UNCHANGED <<run, undone, startedAfterCancel>>
Complete == run = "running" /\ step = 0 /\ done = Steps /\ run' = "done" /\ UNCHANGED <<step, done, undone, startedAfterCancel>>
CancelAct == run = "running" /\ run' = "cancelling" /\ UNCHANGED <<step, done, undone, startedAfterCancel>>
Compensate == run = "cancelling" /\ step = 0 /\ COMPENSATE /\ \E s \in (done \cap Reversible) \ undone :
  undone' = undone \cup {s} /\ UNCHANGED <<run, step, done, startedAfterCancel>>
Cancelled == run = "cancelling" /\ step = 0 /\ (COMPENSATE => (done \cap Reversible) \subseteq undone)
  /\ run' = "cancelled" /\ UNCHANGED <<step, done, undone, startedAfterCancel>>
End == run \in {"done", "cancelled"} /\ UNCHANGED vars
Next == Start \/ Finish \/ Complete \/ CancelAct \/ Compensate \/ Cancelled \/ End

\* Rule 1: no step starts once the cancel is admitted.
NoStartAfterCancel == ~startedAfterCancel
\* Rule 2: a cancelled run leaves no finished reversible step un-compensated.
Undone == run = "cancelled" => (done \cap Reversible) \subseteq undone
\* Rule 3: a cancelled run never ends with a step in flight.
NothingInFlight == run = "cancelled" => step = 0
====
