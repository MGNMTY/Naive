---- MODULE Timer ----
\* A state names a timer (overdue at T). The host's alarm fires it through the door; the
\* move is a self move that raises a cause, so a second firing is not refused by the table.
\* The host may crash after the line is appended and before the alarm is cleared, and fires again.
\* KEYED = TRUE: the timer event's id is (node, timer, sequence of the state's entry), and the
\* timeline refuses a second line with the same id. FALSE: every firing is a new event.
EXTENDS Naturals, Sequences
CONSTANTS KEYED
VARIABLES log, alarm, crashed
vars == <<log, alarm, crashed>>
Id == <<"run/42", "overdue", 1>>
Init == log = <<>> /\ alarm = "set" /\ crashed = FALSE
Fire == alarm = "set"
  /\ log' = (IF KEYED /\ \E i \in 1..Len(log) : log[i] = Id THEN log ELSE Append(log, Id))
  /\ alarm' = "firing" /\ UNCHANGED crashed
Clear == alarm = "firing" /\ alarm' = "cleared" /\ UNCHANGED <<log, crashed>>
Crash == alarm = "firing" /\ ~crashed /\ alarm' = "set" /\ crashed' = TRUE /\ UNCHANGED log
Done == alarm = "cleared" /\ UNCHANGED vars
Next == Fire \/ Clear \/ Crash \/ Done
\* Rule: a timer fires at most once for one entry into its state.
AtMostOnce == Len(log) <= 1
====
