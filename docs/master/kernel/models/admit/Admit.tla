---- MODULE Admit ----
\* The door judges an event against the node's state, then the timeline appends it.
\* Two writers race on one node. CAS = TRUE: the append names the head the door read
\* and is refused when the head moved (compare and append). CAS = FALSE: today's shape.
EXTENDS Naturals, Sequences
CONSTANTS CAS
Writers == {"w1", "w2"}
\* The node's table: open -> done by "finish", open -> gone by "drop". done and gone have no rows.
Moves == [finish |-> <<"open", "done">>, drop |-> <<"open", "gone">>]
Want == [w1 |-> "finish", w2 |-> "drop"]
VARIABLES log, pc, seen
vars == <<log, pc, seen>>

Fold(l) == IF l = <<>> THEN "open" ELSE Moves[l[Len(l)]][2]
\* What a replay of the log gives: an event with no row in the state it meets is an anomaly.
RECURSIVE Anomalies(_, _)
Anomalies(l, s) == IF l = <<>> THEN 0
  ELSE IF Moves[Head(l)][1] = s THEN Anomalies(Tail(l), Moves[Head(l)][2])
  ELSE 1 + Anomalies(Tail(l), s)

Init == log = <<>> /\ pc = [w \in Writers |-> "idle"] /\ seen = [w \in Writers |-> 0]

\* The door reads the state and judges the writer's event.
Judge(w) == pc[w] = "idle"
  /\ (IF Moves[Want[w]][1] = Fold(log)
      THEN pc' = [pc EXCEPT ![w] = "admitted"] /\ seen' = [seen EXCEPT ![w] = Len(log)]
      ELSE pc' = [pc EXCEPT ![w] = "refused"] /\ UNCHANGED seen)
  /\ UNCHANGED log

\* The timeline appends what the door admitted.
Log(w) == pc[w] = "admitted"
  /\ (IF CAS /\ Len(log) # seen[w]
      THEN pc' = [pc EXCEPT ![w] = "idle"] /\ UNCHANGED log   \* head moved: judge again
      ELSE log' = Append(log, Want[w]) /\ pc' = [pc EXCEPT ![w] = "logged"])
  /\ UNCHANGED seen

Done == \A w \in Writers : pc[w] \in {"logged", "refused"} /\ UNCHANGED vars
Next == \E w \in Writers : Judge(w) \/ Log(w) \/ Done

\* Rule: every line on the timeline is a move the node could make where replay meets it.
NoAnomaly == Anomalies(log, "open") = 0
\* Rule: a writer the door admitted is never left without an answer (logged or judged again).
Spec == Init /\ [][Next]_vars
====
