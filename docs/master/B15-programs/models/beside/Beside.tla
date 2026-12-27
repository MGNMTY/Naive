---- MODULE Beside ----
\* A step of a process is done again, and the record it makes is there already. The run before may have made it or somebody
\* else, a person may stand behind it (they said yes to it, or wrote it), and what the step works out now may differ from
\* what it worked out then. A person may put words of their own into the record while the run works. The process that
\* drives the run may die once, right after it wrote and before it knows that it did.
EXTENDS Naturals
CONSTANTS Wait, Merge, Own, Look, News, Leave
VARIABLES made, stood, news, words, live, kept, waits, seen, pc, said, died, over
vars == <<made, stood, news, words, live, kept, waits, seen, pc, said, died, over>>

\* made: whether this step made the record.  stood: whether a person stands behind the version in force.  news: whether the
\* step works out something else now.  words: how often a person put words of their own in.  live: which version is in force.
\* kept: whether the version in force holds the person's words.  waits: how many versions wait for a person.
\* seen: how many of the person's words the waiting version was written over.
\* over: whether the step itself replaced a version that a person stood behind.
Init == /\ made \in BOOLEAN /\ stood \in BOOLEAN /\ news \in BOOLEAN /\ words = 0 /\ live = "old" /\ kept = TRUE
        /\ waits = 0 /\ seen = 0 /\ pc = "work" /\ said = "nothing" /\ died = FALSE /\ over = FALSE

APersonWrites == /\ words = 0 /\ words' = 1 /\ stood' = TRUE /\ kept' = TRUE
                 /\ UNCHANGED <<made, news, live, waits, seen, pc, said, died, over>>
MayWrite == (made \/ ~Own) /\ (news \/ ~News)
Beside == stood /\ Wait
TheStepIsDoneAgain ==
  /\ pc = "work" /\ pc' = "wrote"
  /\ IF ~MayWrite \/ live = "new" \/ (Look /\ waits > 0) THEN UNCHANGED <<live, kept, waits, seen, over>>
     ELSE IF Beside THEN waits' = waits + 1 /\ seen' = words /\ UNCHANGED <<live, kept, over>>
     ELSE live' = "new" /\ over' = stood /\ kept' = (Merge \/ words = 0) /\ UNCHANGED <<waits, seen>>
  /\ UNCHANGED <<made, stood, news, words, said, died>>
TheProcessDies == /\ pc = "wrote" /\ ~died /\ died' = TRUE /\ pc' = "work"
                  /\ UNCHANGED <<made, stood, news, words, live, kept, waits, seen, said, over>>
TheRunEnds == /\ pc = "wrote" /\ (Leave \/ waits = 0) /\ pc' = "over"
              /\ UNCHANGED <<made, stood, news, words, live, kept, waits, seen, said, died, over>>
\* A yes to a version that was written over words that have changed since is refused, and it is asked again from the record as it is.
APersonSaysYes == /\ waits > 0 /\ seen = words /\ said' = "yes" /\ waits' = waits - 1 /\ live' = "new" /\ kept' = (Merge \/ words = 0)
                  /\ UNCHANGED <<made, stood, news, words, seen, pc, died, over>>
APersonSaysNo == /\ waits > 0 /\ said' = "no" /\ waits' = waits - 1
                 /\ UNCHANGED <<made, stood, news, words, live, kept, seen, pc, died, over>>
Over == pc = "over" /\ UNCHANGED vars

Next == APersonWrites \/ TheStepIsDoneAgain \/ TheProcessDies \/ TheRunEnds \/ APersonSaysYes \/ APersonSaysNo \/ Over
Spec == Init /\ [][Next]_vars /\ WF_vars(TheStepIsDoneAgain) /\ WF_vars(TheRunEnds)

\* what a person stands behind is replaced by their yes and by nothing else
InForceUntilYes == ~over
\* what nobody stands behind is replaced as soon as the step is done, and nothing waits for it
ReplacedAtOnce == [][pc = "work" /\ pc' = "wrote" /\ made /\ news /\ ~stood => live' = "new" /\ waits' = waits]_vars
\* the version in force holds what a person put in
KeepsTheirWords == kept
\* a record this step did not make stands
OnlyItsOwn == ~made => live = "old" /\ waits = 0
\* one version waits, whatever died
OneWaits == waits <= 1
\* nobody is asked about work that came out as before
AsksOnlyForNews == waits > 0 => news
\* the run ends whether or not anybody answers
Ends == <>(pc = "over")
====
