------------------------------ MODULE DeadLetter ------------------------------
\* A process run hands a task to a digital worker through a DurableQueue and waits
\* on the item's DurableDeferred. The persisted queue retries the item up to
\* MaxAttempts; when attempts run out the item is dead-lettered and its deferred
\* never resolves. With Deadline = TRUE the run races the deferred against a
\* DurableClock deadline (DurableDeferred.raceAll): the first outcome wins.
EXTENDS Naturals
CONSTANTS MaxAttempts, Deadline
VARIABLES item, attempts, run, outcomes, clock
vars == <<item, attempts, run, outcomes, clock>>

Init == item = "queued" /\ attempts = 0 /\ run = "waiting" /\ outcomes = 0 /\ clock = "ticking"

WorkerTakes   == item = "queued" /\ attempts < MaxAttempts
                 /\ item' = "running" /\ attempts' = attempts + 1 /\ UNCHANGED <<run, outcomes, clock>>
WorkerFails   == item = "running" /\ item' = (IF attempts < MaxAttempts THEN "queued" ELSE "dead")
                 /\ UNCHANGED <<attempts, run, outcomes, clock>>
WorkerSucceeds == item = "running" /\ item' = "done" /\ UNCHANGED <<attempts, run, outcomes, clock>>
\* the deferred resolves the run only if the run is still waiting (first outcome wins)
ResultArrives == item = "done" /\ run = "waiting"
                 /\ run' = "resumed" /\ outcomes' = outcomes + 1 /\ UNCHANGED <<item, attempts, clock>>
DeadlineFires == Deadline /\ clock = "ticking" /\ run = "waiting"
                 /\ clock' = "fired" /\ run' = "timed out" /\ outcomes' = outcomes + 1
                 /\ UNCHANGED <<item, attempts>>
\* a late result after the deadline is recorded and ignored
LateResult    == item = "done" /\ run = "timed out" /\ item' = "ignored" /\ UNCHANGED <<attempts, run, outcomes, clock>>
Done          == run \in {"resumed", "timed out"} /\ item \in {"done", "dead", "ignored"} /\ UNCHANGED vars
DoneIgnored   == run = "resumed" /\ UNCHANGED vars

Next == WorkerTakes \/ WorkerFails \/ WorkerSucceeds \/ ResultArrives \/ DeadlineFires \/ LateResult \/ Done \/ DoneIgnored

OneOutcome == outcomes <= 1
\* the run always has a next step: a parked run with nothing left to do breaks it
NoDeadlock == ENABLED Next
=============================================================================
