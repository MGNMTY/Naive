---- MODULE AskFirst ----
\* One new record that lacks a field only a person can say. A run works the rest out, keeps it, asks, and writes the whole
\* record on a yes. An input may change once, somebody else may make the same record once, the program may die once, and
\* the person may leave the field out of one yes.
EXTENDS Naturals
CONSTANTS Waits, Rereads, Respects, Drops, Keeps, Journals
VARIABLES run, input, prop, propOf, said, live, liveOf, other, crashed, short, works
vars == <<run, input, prop, propOf, said, live, liveOf, other, crashed, short, works>>

\* run: working, asks, then done or refused.  input: which version the input is at.
\* prop: whether the run keeps the record it worked out.  propOf: the version of the input that was worked out from.
\* said: whether the person has said the field.
\* live: "none", "gaps" (no such field in it), "whole" (written on the yes) or "theirs" (made by somebody else).
\* liveOf: the version of the input the written record rests on.  other, crashed, short: each happens once.
\* works: how often the rest was worked out, which costs a call to a model.
Init == /\ run = "working" /\ input = 1 /\ prop = FALSE /\ propOf = 0 /\ said = FALSE /\ live = "none" /\ liveOf = 0
        /\ other = FALSE /\ crashed = FALSE /\ short = FALSE /\ works = 0

\* The rest is worked out and kept in the run. Without `Waits` it is written at once with the gap in it.
TheRunWorksItOut == /\ run = "working" /\ run' = "asks" /\ prop' = TRUE /\ propOf' = input /\ works' = works + 1
                    /\ live' = IF ~Waits /\ live = "none" THEN "gaps" ELSE live
                    /\ UNCHANGED <<input, said, liveOf, other, crashed, short>>
TheInputChanges == /\ input = 1 /\ run \in {"working", "asks"} /\ input' = 2
                   /\ UNCHANGED <<run, prop, propOf, said, live, liveOf, other, crashed, short, works>>
SomebodyElseMakesIt == /\ ~other /\ live = "none" /\ run \in {"working", "asks"} /\ other' = TRUE /\ live' = "theirs"
                       /\ UNCHANGED <<run, input, prop, propOf, said, liveOf, crashed, short, works>>
\* The program dies while the question stands. The next one reads what the run kept. Without `Journals` it kept nothing
TheProgramDies == /\ run = "asks" /\ ~crashed /\ crashed' = TRUE
                  /\ IF Journals THEN UNCHANGED <<run, prop, said>> ELSE run' = "working" /\ prop' = FALSE /\ said' = FALSE
                  /\ UNCHANGED <<input, propOf, live, liveOf, other, short, works>>
Moved == propOf # input
\* a yes that leaves the field out is asked again
AYesLeavesItOut == /\ run = "asks" /\ ~said /\ ~short /\ short' = TRUE
                   /\ UNCHANGED <<run, input, prop, propOf, said, live, liveOf, other, crashed, works>>
\* a yes on something that moved is worked out again first. Without `Keeps` what they said is lost with it
AYesOnWhatMoved == /\ run = "asks" /\ Rereads /\ Moved /\ run' = "working" /\ said' = Keeps
                   /\ UNCHANGED <<input, prop, propOf, live, liveOf, other, crashed, short, works>>
AYesWithTheField ==
  /\ run = "asks" /\ (~Rereads \/ ~Moved) /\ said' = TRUE /\ run' = "done"
  /\ IF live = "theirs" /\ Respects THEN UNCHANGED <<live, liveOf>> ELSE live' = "whole" /\ liveOf' = propOf
  /\ UNCHANGED <<input, prop, propOf, other, crashed, short, works>>
\* a no ends it. Without `Drops` what was kept is written after all
ANo == /\ run = "asks" /\ run' = "refused" /\ prop' = FALSE
       /\ live' = IF ~Drops /\ live = "none" THEN "whole" ELSE live
       /\ UNCHANGED <<input, propOf, said, liveOf, other, crashed, short, works>>
Rest == run \in {"done", "refused"} /\ UNCHANGED vars

Next == TheRunWorksItOut \/ TheInputChanges \/ SomebodyElseMakesIt \/ TheProgramDies \/ AYesLeavesItOut \/ AYesOnWhatMoved
        \/ AYesWithTheField \/ ANo \/ Rest
Spec == Init /\ [][Next]_vars /\ WF_vars(TheRunWorksItOut) /\ WF_vars(AYesOnWhatMoved) /\ WF_vars(AYesWithTheField)

\* no record is ever there without what only a person can say
NeverWithAGap == live # "gaps"
\* what is written rests on the input as it stood when the person said yes, and the input stands still after that
RestsOnWhatStands == live = "whole" => liveOf = input
\* a record somebody else made is never written over
TheirsStands == other => live = "theirs"
\* after a no there is no record of this run's making
ANoLeavesNothing == run = "refused" => live \in {"none", "theirs"}
\* a person never says the same thing twice: once the rest is worked out again, what they said is still there
WordsAreKept == works > 1 \/ (works = 1 /\ run = "working") => said
\* the rest is worked out once, and once more only when the input changed
WorkedOutOnce == works <= input
\* a run that asked comes to an end
ComesToAnEnd == (run = "asks") ~> (run \in {"done", "refused"})
====
