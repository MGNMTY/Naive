---- MODULE TwoDoors ----
\* Box A sends a message to box B (EE-389): an act in A, admitted in B as an observation.
\* OUTBOX = TRUE: the relay sends only lines already on A's timeline. FALSE: A sends, then appends,
\* and A's append can fail after the send. KEYED = TRUE: B refuses a second observation with the
\* same (box A, sequence in A). The relay may retry after a crash.
EXTENDS Naturals, Sequences
CONSTANTS OUTBOX, KEYED
VARIABLES logA, logB, wire, phase, retried
vars == <<logA, logB, wire, phase, retried>>
Msg == <<"A", 1>>
Init == logA = <<>> /\ logB = <<>> /\ wire = {} /\ phase = "start" /\ retried = FALSE
AppendA == phase = "start" /\ OUTBOX /\ logA' = <<Msg>> /\ phase' = "appended" /\ UNCHANGED <<logB, wire, retried>>
SendFirst == phase = "start" /\ ~OUTBOX /\ wire' = {Msg} /\ phase' = "sent" /\ UNCHANGED <<logA, logB, retried>>
AppendAfterSend == phase = "sent" /\ logA' = <<Msg>> /\ phase' = "appended" /\ UNCHANGED <<logB, wire, retried>>
FailAfterSend == phase = "sent" /\ phase' = "failed" /\ UNCHANGED <<logA, logB, wire, retried>>
Relay == phase = "appended" /\ wire' = wire \cup {Msg} /\ UNCHANGED <<logA, logB, phase, retried>>
AdmitB == Msg \in wire
  /\ logB' = (IF KEYED /\ \E i \in 1..Len(logB) : logB[i] = Msg THEN logB ELSE Append(logB, Msg))
  /\ wire' = wire \ {Msg} /\ UNCHANGED <<logA, phase, retried>>
Retry == phase = "appended" /\ ~retried /\ Len(logB) > 0 /\ wire' = {Msg} /\ retried' = TRUE /\ UNCHANGED <<logA, logB, phase>>
Done == wire = {} /\ phase \in {"appended", "failed"} /\ UNCHANGED vars
Next == AppendA \/ SendFirst \/ AppendAfterSend \/ FailAfterSend \/ Relay \/ AdmitB \/ Retry \/ Done
\* Rule 1: every observation in B cites a line that is on A's timeline.
Cited == \A i \in 1..Len(logB) : \E j \in 1..Len(logA) : logA[j] = logB[i]
\* Rule 2: B admits one message at most once.
Once == Len(logB) <= 1
====
