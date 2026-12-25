---- MODULE KeptRecords ----
\* One record about a person who is being erased, and what lets it stay or go. A vendor may hold the same record.
\* How long it must be kept is entered by a person or handed over by a vendor, and may never be entered.
\* The person's own key closes everything about them. A record that stays is copied first, under a second key of its own.
\* The connection can fail and end, the host can crash at any step, and it can be put back once.
EXTENDS Integers
CONSTANTS ANSWERED,   \* "a vendor holds it" counts only when the vendor said so in this walk
          ENTERED,    \* a period that nobody entered is not a period of nothing
          COPYFIRST,  \* the copy under the second key is stored before the line that says the record stays
          NOWAIT,     \* the walk goes on when the vendor does not answer
          ENTRYNOW,   \* the end is read from the entry in force that day, not from the day of the erasure
          DERIVED,    \* the end is worked out every day, never left to a note on the host
          RELFIRST,   \* the second key goes only after the line that lets the record go is stored outside the host
          TELLALL,    \* the person is told what stays
          MARKED      \* the erasure line marks the vendor's id of the person, and the import passes over it
Unset == -1           \* nobody entered anything; 0 is an entry that says "need not be kept"
VARIABLES line,       \* the erasure line: none, here (on the host only) or out (also stored outside it)
          verdict,    \* what the walk decided: [is: none, stays or goes; why: none, vendor or entry; at: here or out]
          letgo,      \* the later line that lets a kept record go, of the same shape
          k1, k2,     \* the person's key; the record's second key: none, live or gone
          conn,       \* the connection to the vendor: up, down or ended
          holds,      \* whether the vendor holds the record, which only the vendor knows
          ans,        \* what the vendor answered in this walk: none, yes or no
          old,        \* an answer from before the walk
          hold,       \* a legal hold is in force
          entry, day, \* the end that was entered, and today
          note,       \* the end as the host noted it when the walk decided; -2 is no note
          told,       \* what the person was last told: none, gone, vendor, unsettled, or until a day
          again,      \* the import brought the record back
          guessed,    \* a record was let go for no reason that holds
          back
vars == <<line, verdict, letgo, k1, k2, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
No == [is |-> "none", why |-> "none", at |-> "here"]
Init == /\ line = "none" /\ verdict = No /\ letgo = No /\ k1 = TRUE /\ k2 = "none" /\ conn = "up"
        /\ holds \in BOOLEAN /\ ans = "none" /\ old \in BOOLEAN /\ hold \in BOOLEAN /\ entry = Unset /\ day = 0
        /\ note = -2 /\ told = "none" /\ again = FALSE /\ guessed = FALSE /\ back = FALSE
\* The world around the walk.
Conn == /\ conn # "ended" /\ conn' \in {"up", "down", "ended"} \ {conn}
        /\ UNCHANGED <<line, verdict, letgo, k1, k2, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
Enter == /\ \/ entry = Unset /\ entry' \in 0..2
            \/ entry = 1 /\ entry' = 2
         /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, ans, old, hold, day, note, told, again, guessed, back>>
Lift == /\ hold /\ hold' = FALSE
        /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, ans, old, entry, day, note, told, again, guessed, back>>
Day == /\ day < 2 /\ day' = day + 1
       /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, ans, old, hold, entry, note, told, again, guessed, back>>
Import == /\ line = "out" /\ conn = "up" /\ holds /\ ~MARKED /\ again' = TRUE
          /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, ans, old, hold, entry, day, note, told, guessed, back>>
\* The walk.
Sign == /\ line = "none" /\ line' = "here"
        /\ UNCHANGED <<verdict, letgo, k1, k2, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
Ship == /\ \/ line = "here" /\ line' = "out" /\ UNCHANGED <<verdict, letgo>>
           \/ /\ line = "out" /\ verdict.is # "none" /\ verdict.at = "here"
              /\ verdict' = [verdict EXCEPT !.at = "out"] /\ UNCHANGED <<line, letgo>>
           \/ /\ letgo.is # "none" /\ letgo.at = "here"
              /\ letgo' = [letgo EXCEPT !.at = "out"] /\ UNCHANGED <<line, verdict>>
        /\ UNCHANGED <<k1, k2, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
Ask == /\ line = "out" /\ conn = "up" /\ ans = "none" /\ ans' = IF holds THEN "yes" ELSE "no"
       /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, old, hold, entry, day, note, told, again, guessed, back>>
\* Why the record may go today, in this order. A hold comes before either.
VendorHolds == ans = "yes" \/ (~ANSWERED /\ ans = "none" /\ old)
Over(e) == IF e = Unset THEN ~ENTERED ELSE e <= day
Reason(e) == IF hold THEN "none" ELSE IF VendorHolds THEN "vendor" ELSE IF Over(e) THEN "entry" ELSE "none"
True(why) == ~hold /\ ((why = "vendor" /\ holds) \/ (why = "entry" /\ entry # Unset /\ entry <= day))
Copy == /\ line = "out" /\ verdict.is = "none" /\ Reason(entry) = "none" /\ k1 /\ k2 = "none" /\ k2' = "live"
        /\ UNCHANGED <<line, verdict, letgo, k1, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
Decide == /\ line = "out" /\ verdict.is = "none" /\ (NOWAIT \/ ans # "none")
          /\ LET why == Reason(entry) IN
             IF why = "none"
             THEN /\ (COPYFIRST => k2 = "live") /\ note' = entry
                  /\ verdict' = [is |-> "stays", why |-> "none", at |-> "here"] /\ UNCHANGED guessed
             ELSE /\ verdict' = [is |-> "goes", why |-> why, at |-> "here"] /\ guessed' = (guessed \/ ~True(why))
                  /\ UNCHANGED note
          /\ UNCHANGED <<line, letgo, k1, k2, conn, holds, ans, old, hold, entry, day, told, again, back>>
DestroyFirst == /\ k1 /\ line = "out" /\ verdict.is # "none" /\ verdict.at = "out" /\ k1' = FALSE
                /\ UNCHANGED <<line, verdict, letgo, k2, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
\* Every day after that, code asks again whether a kept record may go.
LetGo == /\ verdict.is = "stays" /\ verdict.at = "out" /\ ~k1 /\ letgo.is = "none" /\ ((DERIVED /\ ENTRYNOW) \/ note # -2)
         /\ LET why == Reason(IF ENTRYNOW THEN entry ELSE note) IN
            /\ why # "none" /\ letgo' = [is |-> "goes", why |-> why, at |-> "here"] /\ guessed' = (guessed \/ ~True(why))
         /\ UNCHANGED <<line, verdict, k1, k2, conn, holds, ans, old, hold, entry, day, note, told, again, back>>
Gone(l) == l.is = "goes" /\ (RELFIRST => l.at = "out")
DestroySecond == /\ k2 = "live" /\ (Gone(verdict) \/ Gone(letgo)) /\ k2' = "gone"
                 /\ UNCHANGED <<line, verdict, letgo, k1, conn, holds, ans, old, hold, entry, day, note, told, again, guessed, back>>
Truth == LET l == IF letgo.at = "out" THEN letgo ELSE verdict IN
         IF l.is = "goes" THEN (IF l.why = "vendor" THEN "vendor" ELSE "gone")
         ELSE IF hold \/ entry = Unset THEN "unsettled" ELSE IF entry <= day THEN "soon" ELSE IF entry = 1 THEN "until 1" ELSE "until 2"
\* What still has to be said. A day that was told and has come needs no second message; a day that moved does.
Unsaid == told \in {"none", "unsettled"} \/ (told = "until 1" /\ Truth = "until 2")
Tell == /\ ~k1 /\ (letgo.is = "none" \/ letgo.at = "out") /\ (Truth \in {"gone", "vendor"} => k2 # "live")
        /\ Truth # "soon" /\ Unsaid /\ told' = (IF TELLALL THEN Truth ELSE "gone") /\ told' # told
        /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, ans, old, hold, entry, day, note, again, guessed, back>>
Crash == /\ ans # "none" /\ ans' = "none"
         /\ UNCHANGED <<line, verdict, letgo, k1, k2, conn, holds, old, hold, entry, day, note, told, again, guessed, back>>
\* The host is put back: what is only on the host is lost, and what is stored outside it is taken back.
Kept(l) == IF l.at = "out" THEN l ELSE No
PutBack == /\ ~back /\ line # "none" /\ back' = TRUE /\ line' = (IF line = "out" THEN "out" ELSE "none")
           /\ verdict' = Kept(verdict) /\ letgo' = Kept(letgo) /\ note' = -2 /\ ans' = "none"
           /\ UNCHANGED <<k1, k2, conn, holds, old, hold, entry, day, told, again, guessed>>
Idle == UNCHANGED vars
Walk == Ship \/ Copy \/ Decide \/ DestroyFirst \/ LetGo \/ DestroySecond \/ Tell
Next == Conn \/ Enter \/ Lift \/ Day \/ Import \/ Sign \/ Ask \/ Walk \/ Crash \/ PutBack \/ Idle
Spec == /\ Init /\ [][Next]_vars /\ WF_vars(Day) /\ WF_vars(Ship) /\ WF_vars(Copy \/ Decide)
        /\ WF_vars(DestroyFirst) /\ WF_vars(LetGo) /\ WF_vars(DestroySecond) /\ WF_vars(Tell)
\* A record is let go only because the vendor said it holds it, or because an entered period is over, and never under a hold.
NeverGuessed == ~guessed
\* When the person's key is gone, a record that stays can still be opened, until a line lets it go.
NothingLost == ~k1 /\ verdict.is = "stays" /\ letgo.is = "none" => k2 = "live"
\* A key that is gone has a line stored outside the host that says why.
GoneIsExplained == /\ ~k1 => line = "out" /\ verdict.is # "none" /\ verdict.at = "out"
                   /\ k2 = "gone" => \E l \in {verdict, letgo} : l.is = "goes" /\ l.at = "out"
\* A person who is told that a record is gone is told the truth, and so is one who is told that a vendor keeps it.
ToldTheTruth == told \in {"gone", "vendor"} => /\ ~k1 /\ k2 # "live" /\ (told = "vendor" => holds)
\* A vendor's import does not bring an erased person back.
StaysOut == ~again
\* The person's key goes, whatever the vendor does and whether or not anybody enters a period.
FirstKeyGoes == (line = "out") ~> ~k1
\* A kept record goes once its entered period is over and no hold is in force.
PeriodEnds == (~k1 /\ verdict.is = "stays" /\ entry # Unset /\ ~hold) ~> (k2 = "gone")
\* A person who was told that nothing is settled yet hears how it ended.
EndIsTold == (k2 = "gone" /\ told = "unsettled") ~> (told \in {"gone", "vendor"})
\* A person who was told a day hears of a later one, or the record is gone by then.
MoveIsTold == (told = "until 1" /\ entry = 2) ~> (told = "until 2" \/ k2 = "gone")
====
