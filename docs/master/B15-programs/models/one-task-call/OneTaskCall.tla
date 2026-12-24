---- MODULE OneTaskCall ----
\* One task called on its own while a whole run of its process works on the same subject. Task Make creates the record
\* the caller needs and reads one input, which task Prep of another process creates. Task Side is Make's sibling: the
\* caller never asked for it. A call fires the process's program, and the program fires only Make.
EXTENDS Naturals
CONSTANTS Fire, Hold, Refuse, Missing, Cut
VARIABLES caller, run, holder, input, asked, made, first, second, side
vars == <<caller, run, holder, input, asked, made, first, second, side>>

\* caller: idle, called, waiting (on the input), working, done.  run: the whole-process run, idle, working, done.
\* holder: who holds the claim on Make for this subject.  made: how many times the record was created.
\* first, second: the two halves of what Make writes, such as a debit and its credit.  side: Side's runs for the caller.
Init == /\ caller = "idle" /\ run = "idle" /\ holder = "none" /\ input = FALSE /\ asked = FALSE
        /\ made = 0 /\ first = 0 /\ second = 0 /\ side = 0

Call == /\ caller = "idle" /\ caller' = "called" /\ UNCHANGED <<run, holder, input, asked, made, first, second, side>>
\* the input is not there: the program raises a request for it, and the call waits
Miss == /\ caller = "called" /\ ~input /\ caller' = "waiting" /\ asked' = (Missing = "request")
        /\ UNCHANGED <<run, holder, input, made, first, second, side>>
\* the task that creates the input answers the request, or makes it on its own schedule
Prep == /\ ~input /\ asked
        /\ input' = TRUE /\ UNCHANGED <<caller, run, holder, asked, made, first, second, side>>
Free == holder = "none" \/ ~Hold
\* the caller takes the claim. The record may be there already: then it reads it and is done
CallStart == /\ caller \in {"called", "waiting"} /\ input /\ Free
             /\ IF Refuse /\ made > 0 THEN caller' = "done" /\ UNCHANGED holder
                                      ELSE caller' = "working" /\ holder' = "call"
             /\ UNCHANGED <<run, input, asked, made, first, second, side>>
CallEnd == /\ caller = "working" /\ caller' = "done" /\ holder' = "none" /\ made' = made + 1
           /\ first' = first + 1 /\ second' = IF Cut THEN second ELSE second + 1
           /\ side' = IF Fire = "all" THEN side + 1 ELSE side
           /\ UNCHANGED <<run, input, asked>>
RunStart == /\ run = "idle" /\ input /\ Free
            /\ IF Refuse /\ made > 0 THEN run' = "done" /\ UNCHANGED holder
                                     ELSE run' = "working" /\ holder' = "run"
            /\ UNCHANGED <<caller, input, asked, made, first, second, side>>
RunEnd == /\ run = "working" /\ run' = "done" /\ holder' = "none" /\ made' = made + 1
          /\ first' = first + 1 /\ second' = second + 1 /\ UNCHANGED <<caller, input, asked, side>>
Quiet == /\ caller \in {"done", "waiting"} /\ run \in {"idle", "done"} /\ UNCHANGED vars

Next == Call \/ Miss \/ Prep \/ CallStart \/ CallEnd \/ RunStart \/ RunEnd \/ Quiet
Spec == Init /\ [][Next]_vars /\ WF_vars(Miss) /\ WF_vars(Prep) /\ WF_vars(CallStart) /\ WF_vars(CallEnd) /\ WF_vars(RunEnd)

\* the record is created once for one subject, whoever got there first
MadeOnce == made <= 1
\* a call runs the task it named and no sibling
OnlyTheTask == side = 0
\* a call that waits has asked for what it waits on
NeverSilent == caller = "waiting" => (asked \/ input)
\* nothing that may be called leaves the books half written once it ends
Whole == (caller # "working" /\ run # "working") => first = second
\* every call gets its record in the end
Answered == (caller = "called") ~> (caller = "done")
====
