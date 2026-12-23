---- MODULE DueOccurrence ----
\* The occurrences of one due program at the kernel's door. A run ends or fails, an occurrence opens on it, the loop
\* asks or starts as the mode allows, and a person answers. People start runs of their own too, and change the mode.
\* ReadAnswer says whether a start reads the question's own node or believes the sender, OnePerRun whether an
\* occurrence opens on a run another one already follows, and WaitForEnd whether it opens while a run is under way.
EXTENDS Naturals, FiniteSets

CONSTANTS N, ReadAnswer, OnePerRun, WaitForEnd

VARIABLES run, occ, after, answer, mode, unasked, early

vars == <<run, occ, after, answer, mode, unasked, early>>
O == 1..N
R == 0..N
\* Run 0 is the one before any: it ended, and it did not fail.
Init == /\ run = [r \in R |-> IF r = 0 THEN "done" ELSE "none"] /\ occ = [o \in O |-> "due"]
        /\ after = [o \in O |-> 0] /\ answer = [o \in O |-> "none"]
        /\ mode = "ask" /\ unasked = FALSE /\ early = FALSE

UnderWay == \E r \in R : run[r] = "open"
Last == CHOOSE r \in R : run[r] # "none" /\ \A q \in R : run[q] # "none" => q <= r
Opens(o, r) == /\ occ[o] = "due" /\ run[r] \in {"done", "failed"} /\ (r = 0 => \A q \in R \ {0} : run[q] = "none")
               /\ (OnePerRun => \A p \in O : occ[p] # "due" => after[p] # r)
               /\ (WaitForEnd => ~UnderWay)
               /\ after' = [after EXCEPT ![o] = r] /\ early' = (early \/ UnderWay)

Ask(o, r) == /\ Opens(o, r) /\ (mode = "ask" \/ (mode = "auto" /\ run[r] = "failed"))
             /\ occ' = [occ EXCEPT ![o] = "asked"] /\ answer' = [answer EXCEPT ![o] = "open"]
             /\ UNCHANGED <<run, mode, unasked>>
StartDue(o, r) == /\ Opens(o, r) /\ mode = "auto" /\ run[r] # "failed" /\ occ' = [occ EXCEPT ![o] = "started"]
                  /\ UNCHANGED <<run, answer, mode, unasked>>
StartAsked(o) == /\ occ[o] = "asked" /\ mode # "manual" /\ (ReadAnswer => answer[o] = "start")
                 /\ occ' = [occ EXCEPT ![o] = "started"] /\ unasked' = (unasked \/ answer[o] # "start")
                 /\ UNCHANGED <<run, after, answer, mode, early>>
Skip(o) == /\ occ[o] = "asked" /\ mode # "manual" /\ answer[o] = "skip" /\ occ' = [occ EXCEPT ![o] = "skipped"]
           /\ UNCHANGED <<run, after, answer, mode, unasked, early>>
APersonAnswers(o) == /\ answer[o] = "open" /\ \E a \in {"start", "skip"} : answer' = [answer EXCEPT ![o] = a]
                     /\ UNCHANGED <<run, occ, after, mode, unasked, early>>
APersonSetsTheMode == /\ mode' \in {"manual", "ask", "auto"} /\ UNCHANGED <<run, occ, after, answer, unasked, early>>
ARunBegins == /\ Last < N /\ run' = [run EXCEPT ![Last + 1] = "open"] /\ UNCHANGED <<occ, after, answer, mode, unasked, early>>
ARunEnds(r) == /\ run[r] = "open" /\ \E e \in {"done", "failed"} : run' = [run EXCEPT ![r] = e]
               /\ UNCHANGED <<occ, after, answer, mode, unasked, early>>

Next == \/ \E o \in O : StartAsked(o) \/ Skip(o) \/ APersonAnswers(o) \/ \E r \in R : Ask(o, r) \/ StartDue(o, r)
        \/ APersonSetsTheMode \/ ARunBegins \/ (\E r \in R : ARunEnds(r)) \/ UNCHANGED vars
Spec == Init /\ [][Next]_vars

\* An occurrence that was asked about starts only on a person's start.
AskedMeansAnswered == ~unasked
\* No run is followed by two occurrences, so no answer and no failure starts the program twice.
OnePerEnd == \A o, p \in O : o # p /\ occ[o] # "due" /\ occ[p] # "due" => after[o] # after[p]
\* None opens while a run of the program is under way.
NoneWhileUnderWay == ~early
====
