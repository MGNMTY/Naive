---- MODULE Timer ----
\* A state names a timer that comes due twice (weekly, at 1 and 2). No line lands between the two, because a timer
\* that fires is a virtual event of replay and never a line. The host's alarm starts the work of each due date.
\* The host may crash after the work starts and before the alarm is cleared, and fires again.
\* KEYED = TRUE: the work's key is (node, timer, sequence of the last line, due date), and a second start with the
\* same key finds the first. FALSE: every firing starts new work.
\* DUE = FALSE: the key leaves the due date out.
EXTENDS Naturals, Sequences
CONSTANTS KEYED, DUE
VARIABLES started, alarm, at, crashed
vars == <<started, alarm, at, crashed>>
Line == 1
Key(d) == <<"run/42", "weekly", Line, IF DUE THEN d ELSE 0>>
Known(k) == \E i \in 1..Len(started) : started[i].key = k
Init == started = <<>> /\ alarm = "set" /\ at = 1 /\ crashed = FALSE
Fire == alarm = "set"
  /\ started' = (IF KEYED /\ Known(Key(at)) THEN started ELSE Append(started, [key |-> Key(at), due |-> at]))
  /\ alarm' = "firing" /\ UNCHANGED <<at, crashed>>
Clear == alarm = "firing" /\ (IF at = 1 THEN at' = 2 /\ alarm' = "set" ELSE at' = at /\ alarm' = "cleared") /\ UNCHANGED <<started, crashed>>
Crash == alarm = "firing" /\ ~crashed /\ alarm' = "set" /\ crashed' = TRUE /\ UNCHANGED <<started, at>>
Done == alarm = "cleared" /\ UNCHANGED vars
Next == Fire \/ Clear \/ Crash \/ Done
Count(d) == Len(SelectSeq(started, LAMBDA s : s.due = d))
\* The work of one due date starts at most once.
AtMostOnce == \A d \in {1, 2} : Count(d) <= 1
\* The work of every due date starts.
EveryDueRuns == alarm = "cleared" => \A d \in {1, 2} : Count(d) >= 1
====
