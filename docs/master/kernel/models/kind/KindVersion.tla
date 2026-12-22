---- MODULE KindVersion ----
\* A kind's table changes while its nodes have lines on the timeline.
\* STAMP = TRUE: the door stamps each line with the table version it was judged under, and
\* replay reads each line with that version's rows. STAMP = FALSE: replay reads every line
\* with the table that is current at read time (today's replay).
EXTENDS Naturals, Sequences
CONSTANTS STAMP
\* Version 1: open -> done by "finish". Version 2 drops that row and adds open -> closed by "close".
Rows == [v \in {1, 2} |-> IF v = 1 THEN {<<"open", "finish", "done">>}
                                   ELSE {<<"open", "close", "closed">>}]
VARIABLES log, current
vars == <<log, current>>

Has(v, s, e) == \E r \in Rows[v] : r[1] = s /\ r[2] = e
To(v, s, e) == CHOOSE t \in {"done", "closed"} : <<s, e, t>> \in Rows[v]
State == IF log = <<>> THEN "open" ELSE To(log[Len(log)][2], "open", log[Len(log)][1])

Init == log = <<>> /\ current = 1
\* The door admits an event under the current table and logs it with that version.
Admit(e) == log = <<>> /\ Has(current, "open", e) /\ log' = <<<<e, current>>>> /\ UNCHANGED current
\* A release ships version 2 of the table.
Release == current = 1 /\ current' = 2 /\ UNCHANGED log
Done == current = 2 /\ log # <<>> /\ UNCHANGED vars
Next == Admit("finish") \/ Admit("close") \/ Release \/ Done

ReadVersion(i) == IF STAMP THEN log[i][2] ELSE current
\* Rule: replay never meets a logged line its table has no row for.
NoAnomaly == \A i \in 1..Len(log) : Has(ReadVersion(i), "open", log[i][1])
====
