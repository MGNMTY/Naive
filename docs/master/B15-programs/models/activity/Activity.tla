---- MODULE Activity ----
\* Two activities of one process run. A1 reads one record of the business, and A2 reads what A1's task writes.
\* An activity performs nothing: it opens when its inputs exist (entry guard),
\* its task writes a draft, and a code check marks it met or unmet.
\* Unmet sends the run back to the task with the reason. A person may end the run.
\* The record A1 reads may go back to draft and be completed again, as it was or changed. The run finds out on its
\* next read, and an activity that was met by the record reads as not met again (EE-496, B7 record-draft.md, DR-19).
\* ReopenOnDraft: a read that shows the record in draft takes A1 out of met.
\* SameSkips: a record back as it was read meets A1 again without its task.
\* StaysOpen: a run whose activity went back stays open. FALSE closes it, and asking again starts from nothing.
EXTENDS Naturals

CONSTANTS MaxTries, GuardOn, ReturnOnUnmet, ReopenOnDraft, SameSkips, StaysOpen

Acts == {"A1", "A2"}

VARIABLES act, out, good, tries, run, rec, ver, readv, saw, doneOn, dup

vars == <<act, out, good, tries, run, rec, ver, readv, saw, doneOn, dup>>
record == <<rec, ver>>

Init ==
  /\ act = [a \in Acts |-> "waiting"]
  /\ out = [a \in Acts |-> FALSE]      \* the task wrote its record
  /\ good = [a \in Acts |-> FALSE]     \* the record passes the code check
  /\ tries = [a \in Acts |-> 0]
  /\ run = "running"
  /\ rec = "live" /\ ver = 1           \* the record A1 reads, and its version
  /\ readv = 0                         \* the version A1's task last read
  /\ saw = "nothing"                   \* what the run's last read showed of the record
  /\ doneOn = {}                       \* the versions A1 passed its check on, in this run or one before it
  /\ dup = FALSE                       \* A1's task wrote again from a version it had already passed on

InputsThere(a) == IF a = "A1" THEN rec = "live" ELSE act["A1"] = "met"

\* Every read the run makes: it sees the record as it is now, and takes A1 out of met when the record is in draft.
Reads(new) ==
  /\ saw' = rec
  /\ act' = IF ReopenOnDraft /\ rec = "draft" /\ new["A1"] = "met" THEN [new EXCEPT !["A1"] = "waiting"] ELSE new

\* A1 went back, and the record is again as its task read it.
AsItWas == good["A1"] /\ rec = "live" /\ readv = ver

Open(a) ==
  /\ run = "running" /\ act[a] = "waiting"
  /\ (GuardOn => InputsThere(a) /\ (ReopenOnDraft => rec = "live"))
  /\ ~(a = "A1" /\ SameSkips /\ AsItWas)
  /\ Reads([act EXCEPT ![a] = "open"])
  /\ out' = [out EXCEPT ![a] = FALSE]
  /\ good' = [good EXCEPT ![a] = FALSE]
  /\ tries' = [tries EXCEPT ![a] = 0]
  /\ readv' = IF a = "A1" /\ rec = "live" THEN ver ELSE readv
  /\ UNCHANGED <<run, record, doneOn, dup>>

MeetAgain ==
  /\ SameSkips /\ run = "running" /\ act["A1"] = "waiting" /\ AsItWas
  /\ Reads([act EXCEPT !["A1"] = "met"])
  /\ UNCHANGED <<out, good, tries, run, record, readv, doneOn, dup>>

\* The task writes a draft; it may or may not pass the check.
Write(a) ==
  /\ run = "running" /\ act[a] = "open" /\ ~out[a] /\ tries[a] < MaxTries
  /\ \E ok \in BOOLEAN :
       /\ out' = [out EXCEPT ![a] = TRUE]
       /\ good' = [good EXCEPT ![a] = ok /\ (a = "A2" => doneOn # {})]
  /\ tries' = [tries EXCEPT ![a] = @ + 1]
  /\ Reads(act)
  /\ readv' = IF a = "A1" /\ rec = "live" THEN ver ELSE readv
  /\ dup' = (dup \/ (a = "A1" /\ rec = "live" /\ ver \in doneOn))
  /\ UNCHANGED <<run, record, doneOn>>

Check(a) ==
  /\ run = "running" /\ act[a] = "open" /\ out[a]
  /\ Reads([act EXCEPT ![a] = IF good[a] THEN "met" ELSE "unmet"])
  /\ doneOn' = IF a = "A1" /\ good[a] THEN doneOn \cup {readv} ELSE doneOn
  /\ UNCHANGED <<out, good, tries, run, record, readv, dup>>

Return(a) ==
  /\ ReturnOnUnmet
  /\ run = "running" /\ act[a] = "unmet" /\ tries[a] < MaxTries
  /\ act' = [act EXCEPT ![a] = "open"]
  /\ out' = [out EXCEPT ![a] = FALSE]
  /\ good' = [good EXCEPT ![a] = FALSE]
  /\ UNCHANGED <<tries, run, record, readv, saw, doneOn, dup>>

\* The run reads the business before it chooses what to do next.
Look == run = "running" /\ Reads(act) /\ UNCHANGED <<out, good, tries, run, record, readv, doneOn, dup>>

PutBack == rec = "live" /\ rec' = "draft" /\ UNCHANGED <<act, out, good, tries, run, ver, readv, saw, doneOn, dup>>
Complete ==
  /\ rec = "draft" /\ rec' = "live" /\ (ver' = ver \/ (ver < 2 /\ ver' = ver + 1))
  /\ UNCHANGED <<act, out, good, tries, run, readv, saw, doneOn, dup>>

\* Left out by StaysOpen: the run closes while A1 waits for its record, and the next run knows nothing of it.
CloseAndAskAgain ==
  /\ ~StaysOpen /\ run = "running" /\ act["A1"] = "waiting" /\ good["A1"] /\ rec = "draft"
  /\ act' = [a \in Acts |-> "waiting"]
  /\ out' = [a \in Acts |-> FALSE]
  /\ good' = [a \in Acts |-> FALSE]
  /\ tries' = [a \in Acts |-> 0]
  /\ readv' = 0
  /\ UNCHANGED <<run, record, saw, doneOn, dup>>

PersonEnds ==
  /\ run = "running"
  /\ run' = "ended"
  /\ UNCHANGED <<act, out, good, tries, record, readv, saw, doneOn, dup>>

Done ==
  /\ run = "running" /\ \A a \in Acts : act[a] = "met"
  /\ (ReopenOnDraft => rec = "live")
  /\ Reads(act)
  /\ run' = "done"
  /\ UNCHANGED <<out, good, tries, record, readv, doneOn, dup>>

Stop == run \in {"done", "ended"} /\ UNCHANGED vars

Next == Done \/ PersonEnds \/ Stop \/ Look \/ PutBack \/ Complete \/ MeetAgain \/ CloseAndAskAgain
  \/ \E a \in Acts : Open(a) \/ Write(a) \/ Check(a) \/ Return(a)

Spec == Init /\ [][Next]_vars

\* Rules
MetOnlyWhenGood == \A a \in Acts : act[a] = "met" => good[a]
\* A2 never starts before A1 was met. It may stay where it is while A1 is open again.
NeverOpenWithoutInputs == act["A2"] \in {"open", "unmet", "met"} => doneOn # {}
\* Whichever time an activity opens, its inputs are there.
OpensOnInputs == [][\A a \in Acts : (act[a] = "waiting" /\ act'[a] = "open") => InputsThere(a)]_vars
DoneMeansAllMet == run = "done" => \A a \in Acts : act[a] = "met"
\* An unmet activity with tries left can always go back to its task; only exhausted tries wait on a person.
UnmetCanRetry == \A a \in Acts : (run = "running" /\ act[a] = "unmet" /\ tries[a] < MaxTries) => ENABLED Return(a)
\* No activity reads as met by a record the run last saw in draft.
MetByWhatCounts == saw = "draft" => act["A1"] # "met"
\* A record that comes back as it was causes no second write.
NoSecondWrite == ~dup
====
