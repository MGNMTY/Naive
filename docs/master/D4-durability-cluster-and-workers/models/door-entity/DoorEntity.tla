---- MODULE DoorEntity ----
\* The business entity: a persisted mailbox (cluster MessageStorage) in front of the one timeline.
\* A signed act is saved, handled (appended to the timeline), then marked processed.
\* A crash can happen between any two of these; the runner then redelivers unprocessed messages.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS Acts, Dedupe
VARIABLES saved, processed, timeline, handling, crashes
vars == <<saved, processed, timeline, handling, crashes>>

InTimeline(a) == \E i \in 1..Len(timeline) : timeline[i] = a

Init == saved = {} /\ processed = {} /\ timeline = << >> /\ handling = {} /\ crashes = 0

\* Harness sends (or resends) an act; storage keys it by the act id (PrimaryKey), so saving is idempotent.
Send(a) == saved' = saved \cup {a} /\ UNCHANGED <<processed, timeline, handling, crashes>>

\* Runner picks up an unprocessed message (first delivery or redelivery after a crash).
Pick(a) == a \in saved \ processed /\ a \notin handling /\ handling' = handling \cup {a}
  /\ UNCHANGED <<saved, processed, timeline, crashes>>

\* Handler appends to the timeline. With Dedupe it first checks the act id on the timeline.
Handle(a) == a \in handling
  /\ (IF Dedupe /\ InTimeline(a) THEN UNCHANGED timeline ELSE timeline' = Append(timeline, a))
  /\ processed' = processed \cup {a} /\ handling' = handling \ {a}
  /\ UNCHANGED <<saved, crashes>>

\* Crash after the timeline append but before 'processed' is stored.
AppendThenCrash(a) == a \in handling /\ crashes < 1
  /\ (IF Dedupe /\ InTimeline(a) THEN UNCHANGED timeline ELSE timeline' = Append(timeline, a))
  /\ handling' = {} /\ crashes' = crashes + 1 /\ UNCHANGED <<saved, processed>>

Next == \E a \in Acts : Send(a) \/ Pick(a) \/ Handle(a) \/ AppendThenCrash(a)
Spec == Init /\ [][Next]_vars

\* Each act lands on the timeline at most once.
OnceOnTimeline == \A a \in Acts : Cardinality({i \in 1..Len(timeline) : timeline[i] = a}) <= 1
\* Nothing is marked processed that is not on the timeline.
ProcessedIsFact == \A a \in processed : InTimeline(a)
====
