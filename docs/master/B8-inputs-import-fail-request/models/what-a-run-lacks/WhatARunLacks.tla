---- MODULE WhatARunLacks ----
\* One run of a process that needs three records and one tool. Each record has a maker with needs of its own.
\* The problem and the customer need each other, so neither maker can ever begin first. The interviews' maker needs
\* both and nothing needs the interviews back, so it begins by itself once the two are there.
\* ASK = TRUE: what no maker can begin on, and a tool that is not usable, is asked of a person.
\* JOIN = TRUE: a second element that lacks the same thing joins the open question.
\* PERSON_ONLY = TRUE: only a person answers a question.
\* CHECK_TOOL = TRUE: the tool is read right before each call out.
\* GOES_ON = TRUE: an answer sets the run going again without anybody starting it.
EXTENDS Naturals
CONSTANTS ASK, JOIN, PERSON_ONLY, CHECK_TOOL, GOES_ON
VARIABLES exists, by, asked, tool, refusals, run, callOk
vars == <<exists, by, asked, tool, refusals, run, callOk>>

Records == {"problem", "customer", "interviews"}
Things == Records \cup {"tool"}
MakerNeeds == [r \in Records |-> IF r = "problem" THEN {"customer"} ELSE IF r = "customer" THEN {"problem", "customer"} ELSE {"problem", "customer"}]
\* What a record's maker waits on, directly or through another maker. Two rounds cover three records.
Through(S) == S \cup UNION {MakerNeeds[r] : r \in S}
InCircle(r) == r \in Through(Through(MakerNeeds[r]))

There(x) == IF x = "tool" THEN tool = "usable" ELSE exists[x]
Lacks == {x \in Things : ~There(x)}

Init == /\ exists = [r \in Records |-> FALSE] /\ by = [r \in Records |-> "nobody"]
        /\ asked = [x \in Things |-> 0] /\ tool = "absent" /\ refusals = 0
        /\ run = "stopped" /\ callOk = TRUE

\* The run stopped on what it lacks. Only what nothing else can supply reaches a person.
Ask(x) == /\ ASK /\ run = "stopped" /\ x \in Lacks
          /\ (x \in Records => InCircle(x))
          /\ (IF JOIN THEN asked[x] = 0 ELSE asked[x] < 2)
          /\ asked' = [asked EXCEPT ![x] = @ + 1]
          /\ UNCHANGED <<exists, by, tool, refusals, run, callOk>>
\* An answer supplies the thing and closes every question about it.
Answer(x, who) == /\ asked[x] > 0 /\ ~There(x)
                  /\ (PERSON_ONLY => who = "person")
                  /\ asked' = [asked EXCEPT ![x] = 0]
                  /\ (IF x = "tool" THEN tool' = "usable" /\ UNCHANGED <<exists, by>>
                      ELSE exists' = [exists EXCEPT ![x] = TRUE] /\ by' = [by EXCEPT ![x] = who] /\ UNCHANGED tool)
                  /\ UNCHANGED <<refusals, run, callOk>>
\* A maker whose needs are there begins by itself, and nobody is asked.
Make(r) == /\ ~exists[r] /\ (\A n \in MakerNeeds[r] : exists[n])
           /\ exists' = [exists EXCEPT ![r] = TRUE] /\ by' = [by EXCEPT ![r] = "maker"]
           /\ asked' = [asked EXCEPT ![r] = 0]
           /\ UNCHANGED <<tool, refusals, run, callOk>>
\* The far side stops taking the calls, once.
Refuse == tool = "usable" /\ refusals = 0 /\ run # "done" /\ tool' = "refused" /\ refusals' = 1
          /\ UNCHANGED <<exists, by, asked, run, callOk>>
GoOn == GOES_ON /\ run = "stopped" /\ Lacks = {} /\ run' = "running" /\ UNCHANGED <<exists, by, asked, tool, refusals, callOk>>
Call == run = "running" /\ (CHECK_TOOL => tool = "usable")
        /\ callOk' = (tool = "usable") /\ run' = "done" /\ UNCHANGED <<exists, by, asked, tool, refusals>>
Stop == run = "running" /\ tool # "usable" /\ CHECK_TOOL /\ run' = "stopped" /\ UNCHANGED <<exists, by, asked, tool, refusals, callOk>>
Done == run = "done" /\ UNCHANGED vars

Next == \/ \E x \in Things : Ask(x) \/ (\E who \in {"person", "agent"} : Answer(x, who))
        \/ \E r \in Records : Make(r)
        \/ Refuse \/ GoOn \/ Call \/ Stop \/ Done
\* The person answers in the end. How long they may take is the person wait's rule, not this model's.
Spec == Init /\ [][Next]_vars
        /\ \A x \in Things : WF_vars(Ask(x)) /\ WF_vars(Answer(x, "person"))
        /\ \A r \in Records : WF_vars(Make(r))
        /\ WF_vars(GoOn) /\ WF_vars(Call) /\ WF_vars(Stop)

OneQuestion == \A x \in Things : asked[x] <= 1
OnlyAPersonAnswers == \A r \in Records : by[r] # "agent"
AskedOnlyWhenNeeded == asked["interviews"] = 0
CallsWithATool == callOk
Finishes == <>(run = "done")
====
