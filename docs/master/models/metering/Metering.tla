---- MODULE Metering ----
\* One process run, made of attempts (a step and its retries). Each attempt spends cost
\* at an outside engine (model tokens, compute) and the meter records it.
\* Mode "journal": each attempt's cost entry is written durably, keyed by attempt id,
\*   right after the spend and before the attempt's result; a replay rewrites nothing twice.
\* Mode "buffer": costs are kept in memory and written once when the run ends; a crash
\*   loses the buffer, and the replayed run only buffers the attempts it reruns.
EXTENDS Naturals, FiniteSets
CONSTANTS Attempts, Mode
VARIABLES spent, buffer, meter, done, crashed, ended, verified
vars == <<spent, buffer, meter, done, crashed, ended, verified>>

Init == spent = {} /\ buffer = {} /\ meter = {} /\ done = {}
        /\ crashed = FALSE /\ ended = FALSE /\ verified = FALSE

\* The engine is called and cost is incurred (it cannot be taken back).
Spend(a) == ~ended /\ a \notin spent /\ spent' = spent \cup {a}
  /\ (IF Mode = "journal" THEN meter' = meter \cup {a} /\ buffer' = buffer
                          ELSE buffer' = buffer \cup {a} /\ meter' = meter)
  /\ UNCHANGED <<done, crashed, ended, verified>>

\* The attempt's result is recorded (durable, so a replay skips it).
Finish(a) == ~ended /\ a \in spent /\ a \notin done /\ done' = done \cup {a}
  /\ UNCHANGED <<spent, buffer, meter, crashed, ended, verified>>

\* A crash loses memory once; durable state (spent, meter, done) survives.
Crash == ~ended /\ ~crashed /\ crashed' = TRUE /\ buffer' = {}
  /\ UNCHANGED <<spent, meter, done, ended, verified>>

\* The run ends when every attempt is done; buffer mode flushes now.
End == ~ended /\ done = Attempts /\ ended' = TRUE
  /\ (IF Mode = "buffer" THEN meter' = meter \cup buffer ELSE meter' = meter)
  /\ UNCHANGED <<spent, buffer, done, crashed, verified>>

\* Verification of the outcome by its done condition and evidence (may fail).
Verify == ended /\ ~verified /\ verified' = TRUE
  /\ UNCHANGED <<spent, buffer, meter, done, crashed, ended>>

Next == (\E a \in Attempts : Spend(a) \/ Finish(a)) \/ Crash \/ End \/ Verify
        \/ (ended /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars

\* Rule: once the run has ended, every cost incurred is on the meter, exactly once.
MeterComplete == ended => meter = spent
\* Rule: the meter never holds a cost that was not incurred.
MeterTrue == meter \subseteq spent
====
