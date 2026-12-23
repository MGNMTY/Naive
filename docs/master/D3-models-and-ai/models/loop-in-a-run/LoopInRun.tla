---- MODULE LoopInRun ----
\* One reasoning loop over one step of one program run. The run can finish or be given up while the loop is
\* anywhere. AskRun says whether the loop reads the run before each model call, CloseWithRun whether the runner
\* ends a loop whose run ended, and AskLoop whether a step's report reads the step's loop.
EXTENDS Naturals

CONSTANTS Budget, AskRun, CloseWithRun, AskLoop

VARIABLES run, loop, calls, step, late

vars == <<run, loop, calls, step, late>>
Open == {"asking", "calling", "feeding"}
UnderWay == run = "running"

Init == run = "running" /\ loop = "absent" /\ calls = 0 /\ step = "open" /\ late = FALSE

Begin == /\ loop = "absent" /\ UnderWay /\ step = "open" /\ loop' = "asking"
         /\ UNCHANGED <<run, calls, step, late>>
Spend == /\ loop = "asking" /\ calls < Budget /\ (AskRun => UnderWay)
         /\ calls' = calls + 1 /\ late' = (late \/ ~UnderWay) /\ UNCHANGED <<run, step>>
TheModelCallsATool == Spend /\ loop' = "calling"
TheModelAnswers == Spend /\ loop' \in {"done", "asking"}
TheRouterAnswers == loop = "calling" /\ loop' = "feeding" /\ UNCHANGED <<run, calls, step, late>>
TheResultIsFedBack == loop = "feeding" /\ loop' = "asking" /\ UNCHANGED <<run, calls, step, late>>
TheBudgetRunsOut == loop = "asking" /\ calls = Budget /\ loop' = "out-of-budget" /\ UNCHANGED <<run, calls, step, late>>
APersonStops == loop \in Open /\ loop' = "stopped" /\ UNCHANGED <<run, calls, step, late>>
TheRunEnded == CloseWithRun /\ ~UnderWay /\ loop \in Open /\ loop' = "cut-off" /\ UNCHANGED <<run, calls, step, late>>

TheStepIsReported == /\ UnderWay /\ step = "open" /\ (AskLoop => loop = "done") /\ step' = "done"
                     /\ UNCHANGED <<run, loop, calls, late>>
TheRunFinishes == UnderWay /\ step = "done" /\ run' = "finished" /\ UNCHANGED <<loop, calls, step, late>>
APersonGivesUp == UnderWay /\ run' = "given-up" /\ UNCHANGED <<loop, calls, step, late>>

Next == \/ Begin \/ TheModelCallsATool \/ TheModelAnswers \/ TheRouterAnswers \/ TheResultIsFedBack \/ TheBudgetRunsOut
        \/ APersonStops \/ TheRunEnded \/ TheStepIsReported \/ TheRunFinishes \/ APersonGivesUp \/ UNCHANGED vars
Spec == Init /\ [][Next]_vars /\ WF_vars(TheRunEnded)

\* No model call is made for a run that is over.
NoCallAfterTheRun == ~late
\* A step is reported done only on a loop whose output passed.
DoneStandsOnTheLoop == step = "done" => loop = "done"
\* No loop is left open under a run that is over.
EveryLoopEnds == ~UnderWay ~> loop \notin Open
====
