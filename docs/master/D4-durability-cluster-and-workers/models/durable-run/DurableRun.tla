---- MODULE DurableRun ----
\* One activity of a program run on a durable workflow engine (D4, B15 section 8).
\* The run's state is rebuilt from the engine's journal after a restart, and a person answers each wait.
EXTENDS Naturals

CONSTANTS MaxTries, Rounds, MaxCrashes, PerRound, Durable

Outcomes == {"pass", "fail"}
Keys == 1..(Rounds * MaxTries)

VARIABLES phase, round, tries, answers, retries, personRetries, asks, journal, up, crashes

vars == <<phase, round, tries, answers, retries, personRetries, asks, journal, up, crashes>>

\* The wait the run is suspended on: one per round, or one per activity in the bug config.
WaitOf(r) == IF PerRound THEN r ELSE 1

Init ==
  /\ phase = "working" /\ round = 1 /\ tries = 0
  /\ answers = [w \in 1..Rounds |-> "none"]
  /\ retries = 0 /\ personRetries = 0
  /\ asks = [k \in Keys |-> 0]
  /\ journal = [k \in Keys |-> "none"]
  /\ up = TRUE /\ crashes = 0

\* The tasks run once and the exit check answers. A journaled try is replayed, never asked again.
RunTasks ==
  /\ up /\ phase = "working" /\ round <= Rounds
  /\ LET k == (round - 1) * MaxTries + tries + 1 IN
     \E o \in Outcomes :
       /\ IF journal[k] = "none"
            THEN /\ asks' = [asks EXCEPT ![k] = @ + 1]
                 /\ journal' = [journal EXCEPT ![k] = o]
            ELSE /\ o = journal[k]
                 /\ UNCHANGED <<asks, journal>>
       /\ tries' = tries + 1
       /\ phase' = IF o = "pass" THEN "done" ELSE IF tries + 1 < MaxTries THEN "working" ELSE "waiting"
  /\ UNCHANGED <<round, answers, retries, personRetries, up, crashes>>

\* A person answers the wait the run is suspended on.
PersonAnswers ==
  /\ phase = "waiting" /\ answers[WaitOf(round)] = "none"
  /\ \E a \in {"retry", "end"} :
       /\ answers' = [answers EXCEPT ![WaitOf(round)] = a]
       /\ personRetries' = personRetries + (IF a = "retry" THEN 1 ELSE 0)
  /\ UNCHANGED <<phase, round, tries, retries, asks, journal, up, crashes>>

\* The run reads the wait's answer: retry sends the activity back to its tasks, end ends the run.
ReadAnswer ==
  /\ up /\ phase = "waiting" /\ answers[WaitOf(round)] # "none"
  /\ IF answers[WaitOf(round)] = "retry"
       THEN /\ round < Rounds
            /\ phase' = "working" /\ round' = round + 1 /\ tries' = 0 /\ retries' = retries + 1
       ELSE /\ phase' = "ended" /\ UNCHANGED <<round, tries, retries>>
  /\ UNCHANGED <<answers, personRetries, asks, journal, up, crashes>>

\* The process stops. A durable engine keeps the journal and rebuilds the run's state from it on replay;
\* the in-memory engine loses both, so the run starts again from its first try.
Crash ==
  /\ up /\ crashes < MaxCrashes /\ phase \in {"working", "waiting"}
  /\ up' = FALSE /\ crashes' = crashes + 1
  /\ IF Durable
       THEN UNCHANGED <<phase, round, tries, journal>>
       ELSE /\ phase' = "working" /\ round' = 1 /\ tries' = 0
            /\ journal' = [k \in Keys |-> "none"]
  /\ UNCHANGED <<answers, retries, personRetries, asks>>

Restart == /\ ~up /\ up' = TRUE /\ UNCHANGED <<phase, round, tries, answers, retries, personRetries, asks, journal, crashes>>

\* The run is done or ended, or waits on its last round with nobody answering.
Finished == /\ up /\ (phase \in {"done", "ended"} \/ (phase = "waiting" /\ round = Rounds /\ answers[WaitOf(round)] = "retry")) /\ UNCHANGED vars
Waiting == /\ phase = "waiting" /\ answers[WaitOf(round)] = "none" /\ UNCHANGED vars

Next == RunTasks \/ PersonAnswers \/ ReadAnswer \/ Crash \/ Restart \/ Finished \/ Waiting

Spec == Init /\ [][Next]_vars

\* Every time the activity goes back to its tasks after its tries were used up, a person said retry for that wait.
RetryOnlyWhenAsked == retries <= personRetries
\* A model is asked at most once for any one try of the activity, restarts included.
AskedOnce == \A k \in Keys : asks[k] <= 1

====
