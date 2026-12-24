---- MODULE SubjectRuns ----
\* A program that runs once for each record of one type (its subject), such as process 6.2.2 once for each support case.
\* Two customers write. A person answers about "b" and never about "a", the silent one. The intake run takes each message
\* into a case and closes at once. A subject's run drafts the reply its case waits for, waits on the person, and ends.
\*
\* Per    TRUE: one run for each subject. FALSE: one run for the whole process, as it is on 1508d1a4b.
\* Kept   TRUE: the wait is written down with the open run. FALSE: it is held in the memory of the process that carried
\*        the run out, so whoever asks from another process sees none.
\* Narrow TRUE: a run drafts only what belongs to its subject. FALSE: it drafts for every case it read.
\* Join   TRUE: a trigger that finds the subject's run open starts nothing. FALSE: it opens a second run.
\* Since  "start": a change another writer made after the run began makes the subject due again when the run ends.
\*        "end": only a change after the run was recorded does, as due.ts reads it on 1508d1a4b.
EXTENDS Naturals
CONSTANTS Per, Kept, Narrow, Join, Since, MaxMsg
VARIABLES msg, taken, draft, ans, run, open, shown, unseen, stray
vars == <<msg, taken, draft, ans, run, open, shown, unseen, stray>>

Subjects == {"a", "b"}
Silent == {"a"}
Keys == IF Per THEN Subjects ELSE {"all"}
Of(k) == IF k = "all" THEN Subjects ELSE {k}
KeyOf(s) == IF Per THEN s ELSE "all"

\* msg: messages the customer wrote.  taken: the last one a case holds.  draft: the last one a reply was drafted for.
\* ans: the last one a person approved a reply to.  run: none, working, waiting.  open: how many runs a key has open.
\* unseen: a change the subject's runs have not looked at.  stray: some run drafted for a subject that is not its own.
Init == /\ msg = [s \in Subjects |-> 0] /\ taken = msg /\ draft = msg /\ ans = msg
        /\ run = [k \in Keys |-> "none"] /\ open = [k \in Keys |-> 0] /\ shown = [k \in Keys |-> FALSE]
        /\ unseen = [s \in Subjects |-> FALSE] /\ stray = FALSE

CustomerWrites(s) == /\ msg[s] < MaxMsg /\ msg' = [msg EXCEPT ![s] = @ + 1]
                     /\ UNCHANGED <<taken, draft, ans, run, open, shown, unseen, stray>>
\* With one run for all, taking messages in is that run's first activity, so it happens only while no run is open.
Intake(s) == /\ msg[s] > taken[s] /\ (IF Per THEN TRUE ELSE run["all"] = "none")
             /\ taken' = [taken EXCEPT ![s] = msg[s]] /\ unseen' = [unseen EXCEPT ![s] = TRUE]
             /\ UNCHANGED <<msg, draft, ans, run, open, shown, stray>>
Start(k) == /\ \E s \in Of(k) : unseen[s]
            /\ run[k] = "none" \/ (~Join /\ run[k] = "waiting" /\ open[k] < 2)
            /\ run' = [run EXCEPT ![k] = "working"] /\ open' = [open EXCEPT ![k] = @ + 1]
            /\ unseen' = IF Since = "start" THEN [s \in Subjects |-> IF s \in Of(k) THEN FALSE ELSE unseen[s]] ELSE unseen
            /\ UNCHANGED <<msg, taken, draft, ans, shown, stray>>
Target(k) == IF Narrow THEN Of(k) ELSE Subjects
Draft(k) == /\ run[k] = "working"
            /\ draft' = [s \in Subjects |-> IF s \in Target(k) THEN taken[s] ELSE draft[s]]
            /\ stray' = (stray \/ \E s \in Target(k) \ Of(k) : taken[s] > draft[s])
            /\ run' = [run EXCEPT ![k] = "waiting"] /\ shown' = [shown EXCEPT ![k] = Kept]
            /\ UNCHANGED <<msg, taken, ans, open, unseen>>
PersonApproves(s) == /\ s \notin Silent /\ run[KeyOf(s)] = "waiting" /\ shown[KeyOf(s)] /\ draft[s] > ans[s]
                     /\ ans' = [ans EXCEPT ![s] = draft[s]]
                     /\ UNCHANGED <<msg, taken, draft, run, open, shown, unseen, stray>>
End(k) == /\ run[k] = "waiting" /\ \A s \in Of(k) : ans[s] = draft[s]
          /\ run' = [run EXCEPT ![k] = "none"] /\ open' = [open EXCEPT ![k] = 0] /\ shown' = [shown EXCEPT ![k] = FALSE]
          /\ unseen' = IF Since = "end" THEN [s \in Subjects |-> IF s \in Of(k) THEN FALSE ELSE unseen[s]] ELSE unseen
          /\ UNCHANGED <<msg, taken, draft, ans, stray>>
Quiet == /\ \A s \in Subjects : msg[s] = MaxMsg
         /\ \A k \in Keys : run[k] = "waiting" \/ (run[k] = "none" /\ \A s \in Of(k) : ~unseen[s])
         /\ UNCHANGED vars

Next == (\E s \in Subjects : CustomerWrites(s) \/ Intake(s) \/ PersonApproves(s)) \/ (\E k \in Keys : Start(k) \/ Draft(k) \/ End(k)) \/ Quiet
Spec == Init /\ [][Next]_vars /\ (\A s \in Subjects : WF_vars(Intake(s)) /\ WF_vars(PersonApproves(s)))
        /\ (\A k \in Keys : WF_vars(Start(k)) /\ WF_vars(Draft(k)) /\ WF_vars(End(k)))

\* a subject has at most one run open
OneRun == \A k \in Keys : open[k] <= 1
\* a run touches only what belongs to its subject
OwnOnly == ~stray
\* a run that waits on a person says on what, to whoever asks
NeverSilent == \A k \in Keys : run[k] = "waiting" => shown[k]
\* once nothing is open and nothing is due, every message in a case has its answer
NothingMissed == \A s \in Subjects : (run[KeyOf(s)] = "none" /\ ~unseen[s]) => ans[s] = taken[s]
\* the customer whose replies a person does approve is served, whatever the silent one's run is doing
NoneHeldUp == <>[](ans["b"] = msg["b"])
====
