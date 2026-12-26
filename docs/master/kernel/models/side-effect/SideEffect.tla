---- MODULE SideEffect ----
\* A side effect is work a move does to the world outside the kernel (a payment, an email, a deploy).
\* The admitted event starts it after the line is written, never inside the step. Its run is a node:
\*   pending -> held (irreversible: waits for a person) -> running -> done | failed | unknown
\*   unknown -> reconciling -> done | failed           (the world is read back, never retried blind)
\* The world counts how many times the work really happened. The host may crash and replay the
\* timeline at any point; replay rebuilds the run's state from its lines and never starts the work again.
\* APPROVAL = FALSE: an irreversible effect runs without a person.
\* BLIND = TRUE: an unknown outcome is retried instead of read back.
\* KEYED = FALSE: replay starts the work again for the same event.
EXTENDS Naturals
CONSTANTS APPROVAL, BLIND, KEYED
VARIABLES run, approved, world, started
vars == <<run, approved, world, started>>
Init == run = "pending" /\ approved = FALSE /\ world = 0 /\ started = FALSE

Hold == run = "pending" /\ APPROVAL /\ run' = "held" /\ UNCHANGED <<approved, world, started>>
Approve == run = "held" /\ run' = "pending" /\ approved' = TRUE /\ UNCHANGED <<world, started>>
Start == run = "pending" /\ (APPROVAL => approved) /\ (KEYED => ~started)
  /\ run' = "running" /\ started' = TRUE /\ UNCHANGED <<approved, world>>
\* The outside call: it happens or not, and the answer may be lost.
Happens == world' = world + 1 /\ run' \in {"done", "unknown"}
NotHappens == world' = world /\ run' \in {"failed", "unknown"}
Call == run = "running" /\ (Happens \/ NotHappens) /\ UNCHANGED <<approved, started>>
Unknown == run = "unknown" /\ run' = (IF BLIND THEN "running" ELSE "reconciling") /\ UNCHANGED <<approved, world, started>>
Reconcile == run = "reconciling" /\ run' = (IF world > 0 THEN "done" ELSE "failed") /\ UNCHANGED <<approved, world, started>>
\* A crash and replay: the run's state is rebuilt from its lines. Without a key, the start line is not
\* recognised as this event's, so the run looks pending again.
Replay == run \in {"running", "done", "failed"} /\ ~KEYED /\ run' = "pending" /\ UNCHANGED <<approved, world, started>>
End == run \in {"done", "failed"} /\ UNCHANGED vars
Next == Hold \/ Approve \/ Start \/ Call \/ Unknown \/ Reconcile \/ Replay \/ End

\* Rule 1: the work happens at most once for one admitted event.
AtMostOnce == world <= 1
\* Rule 2: an irreversible effect never runs before a person approves it.
PersonFirst == run = "running" => approved
\* Rule 3: done means the work happened; failed means it did not.
Truthful == (run = "done" => world = 1) /\ (run = "failed" => world = 0)
====
