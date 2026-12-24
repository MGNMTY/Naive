---- MODULE MissingRecords ----
\* A run that finds its records missing ends, and nothing failed. What its line in the run log says decides whether it
\* starts again, and who has to say so. packages/naive/src/engine/due.ts reads that line.
\* Two programs, each waiting on a record of the other's kind. A run reads, then writes its line: a record may arrive
\* between the two. A run that reads a missing record may still write something the other one watches.
EXTENDS Naturals
CONSTANTS SaysFailed,  \* the line says "failed", as it did before, so a person is asked to start it again
          Wakes,       \* a write to what it waits on makes it due again
          FromEnd,     \* only writes after the run's end count, not writes after its start
          Bounds,      \* runs in a row that found records missing, with no write by hand between, are counted
          Max, MaxHand, MaxRuns
P == {"a", "b"}
Other(p) == IF p = "a" THEN "b" ELSE "a"
VARIABLES st,     \* due, running, waiting (on records), asks (a person), done
          there,  \* whether the record each program needs is there
          ver,    \* how often what each program watches was written
          saw,    \* the version the last run began from
          read,   \* what the running run read
          row,    \* runs in a row that found records missing
          runs, hand, falsely
vars == <<st, there, ver, saw, read, row, runs, hand, falsely>>

Init == /\ st = [p \in P |-> "due"] /\ there = [p \in P |-> FALSE] /\ ver = [p \in P |-> 0]
        /\ saw = [p \in P |-> 0] /\ read = [p \in P |-> FALSE] /\ row = [p \in P |-> 0]
        /\ runs = [p \in P |-> 0] /\ hand = 0 /\ falsely = FALSE

\* The loop starts a due program, which reads what is there.
Starts(p) == /\ st[p] = "due" /\ runs[p] < MaxRuns
             /\ st' = [st EXCEPT ![p] = "running"] /\ read' = [read EXCEPT ![p] = there[p]]
             /\ saw' = [saw EXCEPT ![p] = ver[p]] /\ runs' = [runs EXCEPT ![p] = @ + 1]
             /\ UNCHANGED <<there, ver, row, hand, falsely>>

\* It ends. With its record it is done. Without, it writes its line, and it may have written what the other one watches.
Finishes(p) == /\ st[p] = "running" /\ read[p]
               /\ st' = [st EXCEPT ![p] = "done"] /\ UNCHANGED <<there, ver, saw, read, row, runs, hand, falsely>>
FindsItMissing(p) == /\ st[p] = "running" /\ ~read[p]
                     /\ st' = [st EXCEPT ![p] = IF SaysFailed THEN "asks" ELSE "waiting"]
                     /\ falsely' = (falsely \/ SaysFailed)
                     /\ saw' = [saw EXCEPT ![p] = IF FromEnd THEN ver[p] ELSE @]
                     /\ row' = [row EXCEPT ![p] = IF row[p] < Max THEN @ + 1 ELSE @]
                     /\ \E w \in BOOLEAN : ver' = IF w THEN [ver EXCEPT ![Other(p)] = @ + 1] ELSE ver
                     /\ UNCHANGED <<there, read, runs, hand>>

\* A person writes by hand what a program watches: the record it needs, or something beside it.
WritesByHand(p) == /\ hand < MaxHand /\ hand' = hand + 1 /\ ver' = [ver EXCEPT ![p] = @ + 1]
                   /\ row' = [row EXCEPT ![p] = 0]
                   /\ \E whole \in BOOLEAN : there' = [there EXCEPT ![p] = @ \/ whole]
                   /\ UNCHANGED <<st, saw, read, runs, falsely>>

\* The next tick finds that what it waits on was written. After Max runs in a row it asks a person instead.
IsDueAgain(p) == /\ Wakes /\ st[p] = "waiting" /\ ver[p] # saw[p]
                 /\ st' = [st EXCEPT ![p] = IF Bounds /\ row[p] >= Max THEN "asks" ELSE "due"]
                 /\ UNCHANGED <<there, ver, saw, read, row, runs, hand, falsely>>
\* Somebody wrote it by hand after the question was asked, which answers the question.
AskedThenWritten(p) == /\ Bounds /\ st[p] = "asks" /\ row[p] = 0 /\ ~SaysFailed
                       /\ st' = [st EXCEPT ![p] = "due"]
                       /\ UNCHANGED <<there, ver, saw, read, row, runs, hand, falsely>>
Rests == UNCHANGED vars

Step(p) == Starts(p) \/ Finishes(p) \/ FindsItMissing(p) \/ IsDueAgain(p) \/ AskedThenWritten(p)
Next == Rests \/ \E p \in P : Step(p) \/ WritesByHand(p)
Spec == Init /\ [][Next]_vars /\ \A p \in P : WF_vars(Step(p))

\* A run that only found its records missing is never on record as failed.
NothingFailed == ~falsely
\* With no write by hand a program runs at most Max times, so two programs cannot start each other without end.
Bounded == \A p \in P : runs[p] <= Max * (1 + hand)
\* A program whose record is there runs to its end, or a person has been asked about it.
Noticed == \A p \in P : [](there[p] => <>(st[p] \in {"done", "asks"}))
====
