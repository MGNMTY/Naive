------------------------------- MODULE Goals -------------------------------
(* One goal of a system, and what Essence may say of it. Nothing about its state is stored: Said is worked out from *)
(* what the repository holds. Each of the four Tie constants is one rule of the design; a bug config drops one.     *)
EXTENDS Naturals
CONSTANTS Versions, TieAgreement, TieService, TieReading, TieObjective
VARIABLES words, yes, objective, under, serves, reading, over, truth
vars == <<words, yes, objective, under, serves, reading, over, truth>>
None == 0
V == 1..Versions
(* yes, serves: the version of the words the yes, or the part, was written for. reading: the objective it was taken for. *)
(* truth: what really holds of the version that stands now, whatever the repository says.                                *)
Init == /\ words = None /\ yes = None /\ objective = None /\ under = None /\ serves = None /\ over = FALSE
        /\ reading = [of |-> None, meets |-> FALSE]
        /\ truth = [agreed |-> FALSE, served |-> FALSE, met |-> FALSE]
SomeoneWritesTheGoal == /\ words < Versions /\ words' = words + 1
   /\ truth' = [agreed |-> FALSE, served |-> FALSE, met |-> FALSE]
   /\ UNCHANGED <<yes, objective, under, serves, reading, over>>
APersonAgrees == /\ words # None /\ yes' = words /\ truth' = [truth EXCEPT !.agreed = TRUE]
   /\ UNCHANGED <<words, objective, under, serves, reading, over>>
SomeoneSetsAnObjective == /\ words # None /\ objective < Versions /\ objective' = objective + 1 /\ under' = words /\ over' = FALSE
   /\ truth' = [truth EXCEPT !.met = FALSE] /\ UNCHANGED <<words, yes, serves, reading>>
APartNamesTheGoal == /\ words # None /\ serves' = words /\ truth' = [truth EXCEPT !.served = TRUE]
   /\ UNCHANGED <<words, yes, objective, under, reading, over>>
ThePartIsRemoved == /\ serves # None /\ serves' = None /\ truth' = [truth EXCEPT !.served = FALSE]
   /\ UNCHANGED <<words, yes, objective, under, reading, over>>
AReadingIsTaken == /\ objective # None /\ ~over
   /\ \E m \in BOOLEAN : reading' = [of |-> objective, meets |-> m] /\ truth' = [truth EXCEPT !.met = m]
   /\ UNCHANGED <<words, yes, objective, under, serves, over>>
TheDatePasses == /\ objective # None /\ ~over /\ over' = TRUE /\ UNCHANGED <<words, yes, objective, under, serves, reading, truth>>
Nothing == UNCHANGED vars
Next == SomeoneWritesTheGoal \/ APersonAgrees \/ SomeoneSetsAnObjective \/ APartNamesTheGoal \/ ThePartIsRemoved
        \/ AReadingIsTaken \/ TheDatePasses \/ Nothing
Agreed    == words # None /\ yes # None /\ (TieAgreement => yes = words)
Measured  == Agreed /\ objective # None /\ ~over /\ (TieObjective => under = words)
Served    == Measured /\ serves # None /\ (TieService => serves = words)
Achieved  == Served /\ reading.meets /\ (TieReading => reading.of = objective)
NeverSaysAgreedWithoutAYesToTheseWords == Agreed => truth.agreed
NeverSaysServedByAPartThatServedOtherWords == Served => truth.served
NeverSaysAchievedOnAnOldReading == Achieved => reading.of = objective /\ reading.meets
NeverSaysMeasurableByAnotherGoalsObjective == Measured => under = words
NeverSaysAchievedAfterItsDate == Achieved => ~over
Spec == Init /\ [][Next]_vars
=============================================================================
