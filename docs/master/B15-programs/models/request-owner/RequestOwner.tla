---- MODULE RequestOwner ----
\* Whom a missing record asks. One request names the record type, the door resolves its owner (T8, the lowest common
\* ancestor of the writers), and only the owner's program answers it. With several writers the owner is above every
\* program, so the request waits there and starts nothing until a person starts one of them.
EXTENDS Naturals, FiniteSets
CONSTANTS Writers, Ask, Cap
VARIABLES state, request, person, runs
vars == <<state, request, person, runs>>

Programs == {"p", "q", "r"}
\* the program that reads the record, and the programs that may write it
All == Programs \cup {"reader"}
\* the owner's program: the writer when there is one, else none
OwnersProgram == IF Cardinality(Writers) = 1 THEN Writers ELSE {}

\* Ask: owner is the design. every starts each writer. silent drops a request no single program answers.
Asked == IF Ask = "every" THEN Writers ELSE OwnersProgram
Raised == IF Writers = {} THEN "need" ELSE IF Asked = {} THEN "at-owner" ELSE "asked"

Init == /\ state = [x \in All |-> IF x = "reader" THEN "started" ELSE "idle"]
        /\ request = "none" /\ person = FALSE /\ runs = 1

\* the reader misses the record and waits
Miss == /\ state["reader"] = "started" /\ request = "none"
        /\ state' = [x \in All |-> IF x = "reader" THEN "waiting" ELSE IF x \in Asked THEN "started" ELSE state[x]]
        /\ request' = IF Ask = "silent" /\ Asked = {} THEN "none" ELSE Raised
        /\ runs' = runs + Cardinality(Asked) /\ UNCHANGED person
\* a person reads the request at the owner and starts one writer: a new action, so its count begins again
Start(x) == /\ request = "at-owner" /\ x \in Writers
            /\ state' = [state EXCEPT ![x] = "started"] /\ request' = "asked" /\ person' = TRUE /\ runs' = 1
Begin(x) == /\ x \in Writers /\ state[x] = "started" /\ state' = [state EXCEPT ![x] = "running"]
            /\ UNCHANGED <<request, person, runs>>
\* a writer's run ends with the record written, and the reader goes on
End(x) == /\ x \in Writers /\ state[x] = "running"
          /\ state' = [state EXCEPT ![x] = "done", !["reader"] = "done"] /\ request' = "made"
          /\ UNCHANGED <<person, runs>>
\* what may stand still: a finished run, a need, which another view takes up, or a request nobody kept
Quiet == /\ state["reader"] # "started" /\ \A x \in Programs : state[x] \in {"idle", "done"}
         /\ request # "at-owner" /\ UNCHANGED vars

Next == Miss \/ Quiet \/ \E x \in Programs : Start(x) \/ Begin(x) \/ End(x)
Spec == Init /\ [][Next]_vars /\ WF_vars(Next)
RunsCapped == runs <= Cap
OneWriter == Cardinality({x \in Programs : state[x] = "running"}) <= 1
\* a program never waits on a record that no request, need or person holds
NeverSilent == state["reader"] = "waiting" => request # "none"
\* a request for a record type that has a writer is met in the end
Answered == (Writers # {} /\ state["reader"] = "waiting") ~> state["reader"] = "done"
====
