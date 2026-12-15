---- MODULE Activity ----
\* Two activities of one process run. A2 reads what A1's task writes.
\* An activity performs nothing: it opens when its inputs exist (entry guard),
\* its task writes a draft, and a code check marks it met or unmet.
\* Unmet sends the run back to the task with the reason. A person may end the run.
EXTENDS Naturals

CONSTANTS MaxTries, GuardOn, ReturnOnUnmet

Acts == {"A1", "A2"}
Needs == [a \in Acts |-> IF a = "A2" THEN {"A1"} ELSE {}]

VARIABLES act, out, good, tries, run

vars == <<act, out, good, tries, run>>

Init ==
  /\ act = [a \in Acts |-> "waiting"]
  /\ out = [a \in Acts |-> FALSE]      \* the task wrote its record
  /\ good = [a \in Acts |-> FALSE]     \* the record passes the code check
  /\ tries = [a \in Acts |-> 0]
  /\ run = "running"

InputsThere(a) == \A b \in Needs[a] : act[b] = "met"

Open(a) ==
  /\ run = "running" /\ act[a] = "waiting"
  /\ (GuardOn => InputsThere(a))
  /\ act' = [act EXCEPT ![a] = "open"]
  /\ UNCHANGED <<out, good, tries, run>>

\* The task writes a draft; it may or may not pass the check.
Write(a) ==
  /\ run = "running" /\ act[a] = "open" /\ ~out[a] /\ tries[a] < MaxTries
  /\ \E ok \in BOOLEAN :
       /\ out' = [out EXCEPT ![a] = TRUE]
       /\ good' = [good EXCEPT ![a] = ok /\ InputsThere(a)]
  /\ tries' = [tries EXCEPT ![a] = @ + 1]
  /\ UNCHANGED <<act, run>>

Check(a) ==
  /\ run = "running" /\ act[a] = "open" /\ out[a]
  /\ act' = [act EXCEPT ![a] = IF good[a] THEN "met" ELSE "unmet"]
  /\ UNCHANGED <<out, good, tries, run>>

Return(a) ==
  /\ ReturnOnUnmet
  /\ run = "running" /\ act[a] = "unmet" /\ tries[a] < MaxTries
  /\ act' = [act EXCEPT ![a] = "open"]
  /\ out' = [out EXCEPT ![a] = FALSE]
  /\ good' = [good EXCEPT ![a] = FALSE]
  /\ UNCHANGED <<tries, run>>

PersonEnds ==
  /\ run = "running"
  /\ run' = "ended"
  /\ UNCHANGED <<act, out, good, tries>>

Done ==
  /\ run = "running" /\ \A a \in Acts : act[a] = "met"
  /\ run' = "done"
  /\ UNCHANGED <<act, out, good, tries>>

Stop == run \in {"done", "ended"} /\ UNCHANGED vars

Next == Done \/ PersonEnds \/ Stop \/ \E a \in Acts : Open(a) \/ Write(a) \/ Check(a) \/ Return(a)

Spec == Init /\ [][Next]_vars

\* Rules
MetOnlyWhenGood == \A a \in Acts : act[a] = "met" => good[a]
NeverOpenWithoutInputs == \A a \in Acts : act[a] \in {"open", "unmet", "met"} => InputsThere(a)
DoneMeansAllMet == run = "done" => \A a \in Acts : act[a] = "met"
\* An unmet activity with tries left can always go back to its task; only exhausted tries wait on a person.
UnmetCanRetry == \A a \in Acts : (run = "running" /\ act[a] = "unmet" /\ tries[a] < MaxTries) => ENABLED Return(a)
====
