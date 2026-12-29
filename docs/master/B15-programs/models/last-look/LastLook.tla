---- MODULE LastLook ----
\* A run changes the records of a type it is shown, while other processes go on making more of them.
\* Before it says done it looks for records that came since it read, and goes back to its tasks for those alone.
\* `made` counts the records there are and `shown` how many of them the run has read. Work on a record is one
\* question to a person or one call to a model, and `asked` counts it for each record.
EXTENDS Naturals
CONSTANTS LooksAgain,  \* the run looks once more before it says done
          OnlyNew,     \* it goes back for the new records alone
          StopsToAsk,  \* out of tries, it asks a person whether to go on
          MaxMade, MaxTries
VARIABLES st, made, shown, asked, tries, missed
vars == <<st, made, shown, asked, tries, missed>>
Ids == 1..MaxMade

Init == /\ st = "reading" /\ made = 1 /\ shown = 0 /\ asked = [i \in Ids |-> 0] /\ tries = 0 /\ missed = FALSE

\* Another process makes a record. It may do so at any moment, also after this run is over.
Another == /\ made < MaxMade /\ made' = made + 1 /\ UNCHANGED <<st, shown, asked, tries, missed>>

\* One try: the run reads what is there and works on it.
Work == /\ st = "reading" /\ tries' = tries + 1 /\ shown' = made
        /\ asked' = [i \in Ids |-> IF i <= made /\ (~OnlyNew \/ i > shown) THEN asked[i] + 1 ELSE asked[i]]
        /\ st' = "worked" /\ UNCHANGED <<made, missed>>

\* The run is about to say done. Looking and saying so are one step, because it decides on one read of the records.
Finish == /\ st = "worked" /\ (~LooksAgain \/ made = shown)
          /\ st' = "done" /\ missed' = (made # shown) /\ UNCHANGED <<made, shown, asked, tries>>
GoesBack == /\ st = "worked" /\ LooksAgain /\ made # shown /\ (tries < MaxTries \/ ~StopsToAsk)
            /\ st' = "reading" /\ UNCHANGED <<made, shown, asked, tries, missed>>
AsksPerson == /\ st = "worked" /\ LooksAgain /\ made # shown /\ tries >= MaxTries /\ StopsToAsk
              /\ st' = "asking" /\ UNCHANGED <<made, shown, asked, tries, missed>>
Answers == /\ st = "asking" /\ st' \in {"reading", "ended"} /\ tries' = 0 /\ UNCHANGED <<made, shown, asked, missed>>

Next == Another \/ Work \/ Finish \/ GoesBack \/ AsksPerson \/ Answers
Spec == Init /\ [][Next]_vars /\ WF_vars(Work) /\ WF_vars(Finish) /\ WF_vars(GoesBack) /\ WF_vars(AsksPerson) /\ WF_vars(Answers)

\* No record that was there when the run said done was passed over.
NoneMissed == ~missed
\* Nobody is asked twice about one record because another one came.
AskedOnce == \A i \in Ids : asked[i] <= 1
\* The run never goes back more often than its tries without a person.
Bounded == tries <= MaxTries
\* It ends: with its work done, or because a person ended it.
Ends == <>(st \in {"done", "ended"})
====
