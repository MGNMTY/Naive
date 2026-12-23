---- MODULE EarlierTable ----
\* A node has lines under an earlier table and one deadline. A release brings the next table, where the deadline does
\* not exist and `draft` is called `open`. Replay steps each line under its own table and carries the state across once.
\* The deadline falls due at time 2. `finish` ends the node under either table.
\* CARRY = "line": the state is carried when the first line under the new table lands, after what fell due before it.
\* CARRY = "release": every state is carried as soon as the new table is there, before what fell due.
\* CARRY = "never": the new table steps the state the earlier one left.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS CARRY
Due == 2
Last == 4
VARIABLES lines, now, table, seen, judged
vars == <<lines, now, table, seen, judged>>

Name(v) == IF v = 1 THEN "draft" ELSE "open"
\* The carry is a function of the state alone. An ended state keeps its name.
Carry(s) == IF s = "draft" THEN "open" ELSE s
Fire(s, t) == IF s = "draft" /\ t >= Due THEN "lapsed" ELSE s
Step(s, v) == IF s = Name(v) THEN "done" ELSE "lost"

Starts(ls) == SelectSeq(ls, LAMBDA l : l.act = "start")
End(ls) == SelectSeq(ls, LAMBDA l : l.act = "finish")
\* The state after these lines, read at time t by a release whose table is v.
Read(ls, t, v) ==
  IF Starts(ls) = <<>> THEN "absent"
  ELSE LET first == Starts(ls)[1]
           s0 == Name(first.table)
           f == End(ls)
           upto == IF f = <<>> THEN t ELSE f[1].at
           at == IF f = <<>> THEN v ELSE f[1].table
           crossed == first.table = 1 /\ at = 2
           s1 == IF CARRY = "release" /\ first.table = 1 /\ v = 2 THEN Carry(s0) ELSE Fire(s0, upto)
           s2 == IF CARRY = "line" /\ crossed THEN Carry(s1) ELSE s1
       IN IF f = <<>> THEN s2 ELSE Step(s2, IF CARRY = "release" /\ v = 2 THEN 2 ELSE f[1].table)

\* What a person was told: whether the node had ended.
Over(s) == s \in {"lapsed", "done"}

Init == lines = <<>> /\ now = 0 /\ table = 1 /\ seen = {} /\ judged = {}
Start == lines = <<>> /\ now = 0 /\ lines' = <<[act |-> "start", at |-> now, table |-> table]>>
  /\ UNCHANGED <<now, table, seen, judged>>
\* The door reads the model at its own time, and lands the line only when the node has not ended.
Finish == /\ lines # <<>> /\ End(lines) = <<>>
          /\ LET s == Read(lines, now, table) IN
             /\ ~Over(s)
             /\ judged' = {[state |-> s, table |-> table]}
             /\ lines' = Append(lines, [act |-> "finish", at |-> now, table |-> table])
          /\ UNCHANGED <<now, table, seen>>
Look == lines # <<>> /\ seen' = seen \cup {[at |-> now, n |-> Len(lines), over |-> Over(Read(lines, now, table))]}
  /\ UNCHANGED <<lines, now, table, judged>>
Tick == now < Last /\ now' = now + 1 /\ UNCHANGED <<lines, table, seen, judged>>
Release == table = 1 /\ lines # <<>> /\ table' = 2 /\ UNCHANGED <<lines, now, seen, judged>>
Done == now = Last /\ UNCHANGED vars
Next == Start \/ Finish \/ Look \/ Tick \/ Release \/ Done

\* Rule: what a read said of a moment, a read of the same moment says after any release.
ReadStands == \A r \in seen : Over(Read(SubSeq(lines, 1, r.n), r.at, table)) = r.over
\* Rule: the door judges only a state its own table has.
Known == \A j \in judged : j.state \in {Name(j.table)}
\* Rule: a line that landed is never lost by a read.
NoneLost == lines # <<>> => Read(lines, now, table) # "lost"
====
