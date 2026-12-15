----------------------------- MODULE Wiring -----------------------------
\* Per-output hand-off between siblings (section 24). A producer task makes
\* output o (a model step, so its value may differ on a rerun); a sibling
\* waiting on o starts as soon as o is available. Durable = the value is
\* recorded before the waiter wakes (DurableDeferred.into). Memory = an
\* in-memory deferred wakes the waiter first and records later (the bug).
\* The run may crash once; after a crash, unrecorded work is redone.
EXTENDS Naturals
CONSTANTS Durable
Vals == {"v1","v2"}
VARIABLES rec, mem, saw, crashed, done
vars == <<rec, mem, saw, crashed, done>>

Init == rec = "none" /\ mem = "none" /\ saw = "none" /\ crashed = FALSE /\ done = FALSE

\* producer makes o; durable mode records it in the same act
Produce == rec = "none" /\ mem = "none"
           /\ (\E v \in Vals :
                 IF Durable THEN (rec' = v /\ mem' = "none")
                            ELSE (mem' = v /\ rec' = rec))
           /\ UNCHANGED <<saw, crashed, done>>
\* memory mode: the value is written to the journal later
Record == ~Durable /\ mem # "none" /\ rec = "none"
           /\ rec' = mem /\ UNCHANGED <<mem, saw, crashed, done>>
\* the waiting sibling wakes on whatever its deferred holds
Wake == saw = "none"
           /\ (IF Durable THEN (rec # "none" /\ saw' = rec)
                          ELSE (mem # "none" /\ saw' = mem))
           /\ UNCHANGED <<rec, mem, crashed, done>>
\* crash: memory is lost, the journal survives; the consumer's start was
\* already sent onward (its own step may have side effects), so saw stays
Crash == ~crashed /\ crashed' = TRUE /\ mem' = "none"
           /\ UNCHANGED <<rec, saw, done>>
\* memory mode after a crash: the journal's value is loaded back
Replay == ~Durable /\ crashed /\ mem = "none" /\ rec # "none"
           /\ mem' = rec /\ UNCHANGED <<rec, saw, crashed, done>>
Finish == saw # "none" /\ rec # "none" /\ ~done /\ done' = TRUE
           /\ UNCHANGED <<rec, mem, saw, crashed>>
Idle == done /\ UNCHANGED vars

Next == Produce \/ Record \/ Replay \/ Wake \/ Crash \/ Finish \/ Idle

\* the sibling acted on exactly the value the run keeps
SawWhatWasKept == (saw # "none" /\ rec # "none") => saw = rec
=============================================================================
