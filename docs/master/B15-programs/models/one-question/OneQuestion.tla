---- MODULE OneQuestion ----
\* One run with six activities. `p` and `s` each ask a person, about a record of a type of their own. `reads` reads the type
\* `p` asks about. `free` needs neither answer. `looks` needs no answer to do its work, but its check looks at the type `p`
\* asks about. `edits` needs neither answer, and changes the record `s` asks about. Activities take turns. The person
\* answers in any order while the run stands, and the process may die once, which starts the steps again from what is written down.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS GoesOn, Holds, Aside, Fresh, Writes, Keeps
VARIABLES st, record, shown, open, said, given, log, taken, stands, alarm, early, died
vars == <<st, record, shown, open, said, given, log, taken, stands, alarm, early, died>>

Askers == {"p", "s"}
Work == Askers \union {"reads", "free", "looks", "edits"}
Range(q) == {q[i] : i \in 1..Len(q)}

\* st: where each activity is.  record: the version of the record `s` asks about, and shown: the version its question shows.
\* open: the questions a person sees.  said: what the person answered, and given: what of it is kept.
\* log: the answers in the order the run took them, as written down, and taken: those this program took.
Start == [w \in Work |-> "ready"]
Init == /\ st = Start /\ record = 1 /\ shown = 0 /\ open = {} /\ said = {} /\ given = {} /\ log = <<>> /\ taken = <<>>
        /\ stands = FALSE /\ alarm = FALSE /\ early = FALSE /\ died = FALSE

Asking == {a \in Askers : st[a] = "asks"}
Waits(w) == w = "reads" /\ st["p"] # "done" /\ Holds
Ready == {w \in Work : (st[w] = "ready" /\ ~Waits(w)) \/ (st[w] = "aside" /\ st["p"] = "done")}
May == IF GoesOn \/ Asking = {} THEN Ready ELSE {}

\* One activity works until it is through or asks. An asker's turn ends at its question.
Turn(w) ==
  /\ ~stands /\ w \in May
  /\ st' = [st EXCEPT ![w] = IF w \in Askers THEN "asks" ELSE IF w = "looks" /\ st["p"] # "done" /\ Aside THEN "aside" ELSE "done"]
  /\ alarm' = (alarm \/ (w = "looks" /\ st["p"] # "done" /\ ~Aside))
  /\ early' = (early \/ (w = "reads" /\ st["p"] # "done"))
  /\ record' = IF w = "edits" THEN 2 ELSE record
  /\ shown' = IF w = "s" THEN record ELSE shown
  /\ UNCHANGED <<open, said, given, log, taken, stands, died>>

\* A question whose record the run's own work changed is put again before the run stands.
PutAgain == /\ ~stands /\ May = {} /\ Fresh /\ st["s"] = "asks" /\ shown # record /\ shown' = record
            /\ UNCHANGED <<st, record, open, said, given, log, taken, stands, alarm, early, died>>
Told == Fresh /\ st["s"] = "asks" => shown = record

\* What is written down as taken is taken in that order, and only then an answer that is new.
Next1 == IF Len(taken) < Len(log) /\ Writes THEN {log[Len(taken) + 1]} ELSE (given \intersect Asking)
Take(a) == /\ ~stands /\ May = {} /\ Told /\ a \in Next1 /\ a \in Asking
           /\ taken' = Append(taken, a)
           /\ log' = IF Len(taken) < Len(log) THEN log ELSE Append(log, a)
           /\ given' = IF Keeps THEN given ELSE given \ (Askers \ {a})
           /\ st' = [st EXCEPT ![a] = "done"]
           /\ UNCHANGED <<record, shown, open, said, stands, alarm, early, died>>
Stand == /\ ~stands /\ May = {} /\ Told /\ Next1 \intersect Asking = {} /\ Asking # {}
         /\ stands' = TRUE /\ open' = Asking
         /\ UNCHANGED <<st, record, shown, said, given, log, taken, alarm, early, died>>

\* The person may answer one question or both before the run goes on.
APersonAnswers(a) == /\ stands /\ a \in open \ said /\ said' = said \union {a} /\ given' = given \union {a}
                     /\ UNCHANGED <<st, record, shown, open, log, taken, stands, alarm, early, died>>
GoOn == /\ stands /\ given \intersect Asking # {} /\ stands' = FALSE
        /\ UNCHANGED <<st, record, shown, open, said, given, log, taken, alarm, early, died>>
\* A new program does the steps again. What the first one wrote stays as it is, so nothing is written twice.
TheProcessDies == /\ ~died /\ died' = TRUE /\ st' = Start /\ taken' = <<>> /\ stands' = FALSE /\ shown' = 0
                  /\ UNCHANGED <<record, open, said, given, log, alarm, early>>
Over == \A w \in Work : st[w] = "done"

Next == (\E w \in Work : Turn(w)) \/ PutAgain \/ (\E a \in Askers : Take(a) \/ APersonAnswers(a)) \/ Stand \/ GoOn \/ TheProcessDies \/ (Over /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars /\ WF_vars(Next) /\ \A a \in Askers : WF_vars(APersonAnswers(a))

\* a run that stands at its questions has nothing left that it could do without an answer
NothingReadyStands == stands => Ready = {}
\* work that reads what a question may change is done after the answer
NeedsItWaits == ~early
\* a check that looks at what is asked about asks nobody to try again
NoFalseAlarm == ~alarm
\* while the run stands, each question shows its record as it is
NoStaleQuestion == stands /\ st["s"] = "asks" => shown = record
\* a program that starts again takes the answers in the order the one before took them
SameOrderAgain == \A i \in 1..Len(taken) : i <= Len(log) /\ taken[i] = log[i]
\* each answer is taken once, and none a person gave is dropped
EachAnswerOnce == Cardinality(Range(log)) = Len(log) /\ said \subseteq (given \union Range(log))
\* once the person answers, the run ends
ItEnds == <>[]Over
====
