---- MODULE Redo ----
\* A run asks a person about what its second step made from what its first step made from one record. A third step rests on
\* nothing here. The record may change twice at any moment until the yes, the process may die once while it does steps
\* again, and the person says yes whenever a question stands.
EXTENDS Naturals
CONSTANTS Redoes, Checks, Only, Chains, Again, Journals
VARIABLES input, saw, first, second, apart, asked, pc, died
vars == <<input, saw, first, second, apart, asked, pc, died>>

\* input: the version the record is at.  saw: the version the run last read.
\* first, second: the version each step's work goes back to.  apart: how often the third step was done.
\* asked: the version the question that stands goes back to.  pc: asks, one or two (which step is done again next), done.
Init == input = 1 /\ saw = 1 /\ first = 1 /\ second = 1 /\ apart = 1 /\ asked = 1 /\ pc = "asks" /\ died = FALSE

TheRecordChanges == /\ input < 3 /\ pc # "done" /\ input' = input + 1
                    /\ UNCHANGED <<saw, first, second, apart, asked, pc, died>>
\* The run looks at its records again, because somebody asked where it stands or because an answer came.
ItIsLookedAt == /\ pc = "asks" /\ saw # input /\ saw' = input /\ pc' = IF Redoes THEN "one" ELSE "asks"
                /\ UNCHANGED <<input, first, second, apart, asked, died>>
TheFirstAgain == /\ pc = "one" /\ first' = input /\ pc' = "two" /\ apart' = IF Only THEN apart ELSE apart + 1
                 /\ UNCHANGED <<input, saw, second, asked, died>>
\* What changed after the first step read it is seen here, and the steps that rest on it are done once more.
TheSecondAgain == /\ pc = "two" /\ second' = (IF Chains THEN first ELSE second) /\ saw' = input
                  /\ IF Again /\ input # first THEN pc' = "one" /\ UNCHANGED asked ELSE pc' = "asks" /\ asked' = second'
                  /\ UNCHANGED <<input, first, apart, died>>
\* Without `Journals` whoever picks the run up takes the records as they are now for what it had seen.
TheProcessDies == /\ pc \in {"one", "two"} /\ ~died /\ died' = TRUE
                  /\ IF Journals THEN UNCHANGED <<pc, saw>> ELSE pc' = "asks" /\ saw' = input
                  /\ UNCHANGED <<input, first, second, apart, asked>>
APersonSaysYes == /\ pc = "asks" /\ (~Checks \/ saw = input) /\ pc' = "done"
                  /\ UNCHANGED <<input, saw, first, second, apart, asked, died>>
Over == pc = "done" /\ UNCHANGED vars

Next == TheRecordChanges \/ ItIsLookedAt \/ TheFirstAgain \/ TheSecondAgain \/ TheProcessDies \/ APersonSaysYes \/ Over
Spec == Init /\ [][Next]_vars /\ WF_vars(TheFirstAgain) /\ WF_vars(TheSecondAgain)

\* a question that is put by the records as they stand is about work that rests on them
NothingOldIsAsked == pc = "asks" /\ saw = input => asked = input
\* a yes is taken only to work that rests on the record as it is
NoYesToOldWork == pc = "done" => second = input
\* what follows a step that was done again is done again too
InOrder == pc = "asks" => second = first
\* a step that rests on nothing that changed is left alone
OnlyWhatRests == apart = 1
\* a run that does steps again comes back to its question
AsksAgain == (pc \in {"one", "two"}) ~> (pc = "asks")
====
