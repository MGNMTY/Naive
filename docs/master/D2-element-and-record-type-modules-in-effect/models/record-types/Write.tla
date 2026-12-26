---- MODULE Write ----
\* Two writers and one crash, over the lifecycle of a schema-generated kind. Acts.tla in this folder says who may move
\* a record; this module says what happens when two of them move it at once, or one dies halfway.
\* A module that instances this one defines Rows, Absorbing, Recheck and LogFirst, and declares the variables below.
\* Recheck TRUE is the design: under the record's lock a write compares the bytes it was judged from with the bytes
\* that stand, and is refused when they differ. LogFirst FALSE is the design: the record is written, then its line.
EXTENDS Naturals, Sequences
CONSTANT Recheck, LogFirst, Rows, Absorbing
VARIABLES status, line, pc, base, row, lock, crashed, stray
wvars == <<status, line, pc, base, row, lock, crashed, stray>>
Writers == {"one", "two"}
Free == "nobody"
Init == /\ status = "absent" /\ line = "absent" /\ lock = Free /\ crashed = FALSE /\ stray = FALSE
        /\ pc = [w \in Writers |-> "idle"] /\ base = [w \in Writers |-> "absent"] /\ row = [w \in Writers |-> 1]
\* A writer reads the record and is told its move has a row.
Judge(w, i) == /\ pc[w] = "idle" /\ Rows[i].from = status
               /\ pc' = [pc EXCEPT ![w] = "judged"] /\ base' = [base EXCEPT ![w] = status] /\ row' = [row EXCEPT ![w] = i]
               /\ UNCHANGED <<status, line, lock, crashed, stray>>
Take(w) == /\ pc[w] = "judged" /\ lock = Free /\ lock' = w /\ pc' = [pc EXCEPT ![w] = "holds"]
           /\ UNCHANGED <<status, line, base, row, crashed, stray>>
\* The record moved since it was judged: nothing is written and the writer is told to read it again.
Conflict(w) == /\ pc[w] = "holds" /\ Recheck /\ status # base[w]
               /\ pc' = [pc EXCEPT ![w] = "idle"] /\ lock' = Free /\ UNCHANGED <<status, line, base, row, crashed, stray>>
May(w) == Recheck => status = base[w]
\* The record's own write. `stray` remembers a move made from a state its row does not start at.
Put(w) == status' = Rows[row[w]].to /\ stray' = (stray \/ Rows[row[w]].from # status)
First(w) == /\ pc[w] = "holds" /\ May(w) /\ pc' = [pc EXCEPT ![w] = "half"]
            /\ IF LogFirst THEN line' = Rows[row[w]].to /\ UNCHANGED <<status, stray>> ELSE Put(w) /\ UNCHANGED line
            /\ UNCHANGED <<base, row, lock, crashed>>
Second(w) == /\ pc[w] = "half" /\ pc' = [pc EXCEPT ![w] = "idle"] /\ lock' = Free
             /\ IF LogFirst THEN Put(w) /\ UNCHANGED line ELSE line' = Rows[row[w]].to /\ UNCHANGED <<status, stray>>
             /\ UNCHANGED <<base, row, crashed>>
\* The process dies at any point, once. Its lock is a dead process's, so the next writer takes it.
Crash(w) == /\ ~crashed /\ pc[w] # "idle" /\ crashed' = TRUE /\ pc' = [pc EXCEPT ![w] = "idle"]
            /\ lock' = (IF lock = w THEN Free ELSE lock) /\ UNCHANGED <<status, line, base, row, stray>>
Rest == /\ status \in Absorbing /\ \A w \in Writers : pc[w] = "idle" /\ UNCHANGED wvars
Next == (\E w \in Writers : (\E i \in 1..Len(Rows) : Judge(w, i)) \/ Take(w) \/ Conflict(w) \/ First(w) \/ Second(w) \/ Crash(w)) \/ Rest
Spec == Init /\ [][Next]_wvars
States == {"absent"} \cup {Rows[i].to : i \in 1..Len(Rows)}
TypeOK == status \in States /\ line \in States /\ lock \in Writers \cup {Free}
\* The timeline never says a move happened that the record does not hold: when nobody is writing, the line is the
\* record, or the record is one row ahead of it because a writer died before its line.
Reaches(a, b) == a = b \/ \E i \in 1..Len(Rows) : Rows[i].from = a /\ Rows[i].to = b
LineIsNeverAhead == (lock = Free /\ line # status) => crashed /\ Reaches(line, status)
\* Every change is a row of the table from the state that really stood, whoever else was writing.
EveryMoveHasARow == ~stray
\* Nothing leaves an absorbing state, two writers or a crash included.
AbsorbingStays == [][(status \in Absorbing) => (status' = status)]_wvars
====
