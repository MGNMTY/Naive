---- MODULE ChangeAfter ----
\* A record was handed on, and something it rests on changes, 1..Max times. The process that made the record asks for a look at
\* it, and the one later process looks and closes the request, or the owner does. `input` counts the changes, and `looked` is the
\* newest change the record was looked at with. A request says the change it was last worded for.
EXTENDS Naturals, Sequences
CONSTANTS Max,
          AsRead,     \* a request is closed only on the words the work was done from
          AsksAgain,  \* a change after a settled request is asked for in a new one
          Closer,     \* somebody closes requests of this type: a later process, or the owner
          MayRefuse   \* a person may turn a request down
VARIABLES input, reqs, at, seen, looked
vars == <<input, reqs, at, seen, looked>>
N == Len(reqs)
IsOpen == N > 0 /\ reqs[N].st = "requested"
Said == IF N = 0 THEN 0 ELSE reqs[N].words

Init == input = 0 /\ reqs = <<>> /\ at = "idle" /\ seen = 0 /\ looked = 0

Change == input < Max /\ input' = input + 1 /\ UNCHANGED <<reqs, at, seen, looked>>
\* The maker sees a change its last request does not say: it words the open one again, or raises the next.
Reword == Said < input /\ IsOpen /\ reqs' = [reqs EXCEPT ![N].words = input] /\ UNCHANGED <<input, at, seen, looked>>
Raise  == Said < input /\ ~IsOpen /\ (N = 0 \/ AsksAgain) /\ reqs' = Append(reqs, [words |-> input, st |-> "requested"]) /\ UNCHANGED <<input, at, seen, looked>>
\* The later process reads the request, does the work it asks for, and closes it. It may stop at any point and start over.
Read  == Closer /\ at = "idle" /\ IsOpen /\ seen' = Said /\ at' = "work" /\ UNCHANGED <<input, reqs, looked>>
Work  == at = "work" /\ looked' = seen /\ at' = "close" /\ UNCHANGED <<input, reqs, seen>>
Close == /\ at = "close" /\ at' = "idle" /\ UNCHANGED <<input, seen, looked>>
         /\ reqs' = IF IsOpen /\ (~AsRead \/ Said = seen) THEN [reqs EXCEPT ![N].st = "answered"] ELSE reqs
Stop  == at # "idle" /\ at' = "idle" /\ UNCHANGED <<input, reqs, seen, looked>>
Refuse == MayRefuse /\ IsOpen /\ reqs' = [reqs EXCEPT ![N].st = "refused"] /\ UNCHANGED <<input, at, seen, looked>>

Next == Change \/ Reword \/ Raise \/ Read \/ Work \/ Close \/ Stop \/ Refuse
Spec == Init /\ [][Next]_vars /\ WF_vars(Reword) /\ WF_vars(Raise) /\ WF_vars(Read) /\ WF_vars(Work) /\ SF_vars(Work) /\ SF_vars(Close)

\* An answered request says nothing the record was not looked at with.
AnsweredWasLookedAt == \A n \in 1..N : reqs[n].st = "answered" => looked >= reqs[n].words
\* No two requests about the record are open at once.
OneOpen == \A n \in 1..N : n < N => reqs[n].st # "requested"
\* Every change is said in a request.
NoneMissed == <>(Said = Max) \/ <>[](input < Max)
\* No request is open for good.
Settles == []<>(~IsOpen)
====
