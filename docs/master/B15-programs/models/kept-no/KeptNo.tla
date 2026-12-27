---- MODULE KeptNo ----
\* One activity that asks a person about a record, over several runs of its process. The person says no, and may name a
\* day. The record is worked out from a base that somebody else changes twice: the first change leaves the record as it
\* was, and the second changes what it says. A run is started by the loop when it has a reason to, or by the schedule,
\* which has none. The person says no at most twice.
EXTENDS Naturals
CONSTANTS Keeps, Carries, Looks, SameWords, Dated, Wakes
VARIABLES at, base, day, named, kept, told, noes, nag, deaf
vars == <<at, base, day, named, kept, told, noes, nag, deaf>>

\* What the record says when it is worked out from a base.
Words(b) == IF b = 3 THEN "other" ELSE "first"

\* at: new, before the first run; look, a run at work; asks, it stands at the question; shut, no run is open; done.
\* day: whether the day the person named has come, and named: whether the last no named one.
\* kept: the base the no in the run log rests on, 0 for none.  told: the base the person really said no to, 0 for never.
Init == /\ at = "new" /\ base = 1 /\ day = FALSE /\ named = FALSE /\ kept = 0 /\ told = 0 /\ noes = 0 /\ nag = FALSE /\ deaf = FALSE

\* What a person would want to be asked about again: other words, or the day they named.
News == told # 0 /\ (Words(told) # Words(base) \/ (named /\ day))
\* What lets the loop start a run that a no closed.
Due == kept # 0 /\ Wakes /\ (kept # base \/ (named /\ day))

TheLoopStartsIt == at = "new" \/ (at = "shut" /\ Due)
TheScheduleStartsIt == at = "shut"
Starts == /\ (TheLoopStartsIt \/ TheScheduleStartsIt) /\ at' = "look"
          /\ UNCHANGED <<base, day, named, kept, told, noes, nag, deaf>>

DayCame == Dated /\ named /\ day
StillNo == /\ kept # 0 /\ ~DayCame
           /\ (kept = base \/ ~Looks \/ (SameWords /\ Words(kept) = Words(base)))
\* The no still stands, so nobody is asked. The run closes, and the next one reads the no in the line this one leaves.
Holds == /\ at = "look" /\ StillNo /\ at' = "shut"
         /\ kept' = IF Carries THEN base ELSE 0
         /\ deaf' = (deaf \/ News)
         /\ UNCHANGED <<base, day, named, told, noes, nag>>
Asks == /\ at = "look" /\ ~StillNo /\ at' = "asks"
        /\ nag' = (nag \/ (told # 0 /\ ~News))
        /\ UNCHANGED <<base, day, named, kept, told, noes, deaf>>

SaysNo(d) == /\ at = "asks" /\ noes < 2 /\ at' = "shut" /\ noes' = noes + 1
             /\ told' = base /\ named' = d /\ day' = FALSE
             /\ kept' = IF Keeps THEN base ELSE 0
             /\ UNCHANGED <<base, nag, deaf>>
SaysYes == /\ at = "asks" /\ at' = "done" /\ UNCHANGED <<base, day, named, kept, told, noes, nag, deaf>>

\* While a question stands, a change to its base puts it again, which Redo.tla holds, so here it moves between runs only.
TheBaseChanges == /\ at = "shut" /\ base < 3 /\ base' = base + 1 /\ UNCHANGED <<at, day, named, kept, told, noes, nag, deaf>>
TheDayComes == /\ at = "shut" /\ named /\ ~day /\ day' = TRUE /\ UNCHANGED <<at, base, named, kept, told, noes, nag, deaf>>

Next == Starts \/ Holds \/ Asks \/ (\E d \in BOOLEAN : SaysNo(d)) \/ SaysYes \/ TheBaseChanges \/ TheDayComes \/ (at = "done" /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars

\* nobody is asked again while what they said no to says the same and their day has not come
NotAskedAgain == ~nag
\* a run that has news for the person asks them
NewsIsAsked == ~deaf
\* once there is news, the loop has a reason to start a run
NewsStartsARun == at = "shut" /\ News => Due
====
