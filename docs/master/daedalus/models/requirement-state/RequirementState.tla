---- MODULE RequirementState ----
\* One requirement and the runs of the command that proves it (D12, EE-558). A person edits the working folder, commits,
\* and runs the proof; a run may be cut off, and the folder may change while a run is under way. The state shown is
\* derived on every read from the code as it is now and the runs recorded. Nobody writes a state.
\* Bugs names the guards a sloppy design leaves out; the design config sets Bugs = {} and every rule holds.
EXTENDS Naturals, Sequences

CONSTANTS Bugs, MaxSteps

\* The code a requirement can meet: right, wrong, a proof file that runs no test, or no code at all.
Codes == {"right", "wrong", "hollow", "absent"}
\* What a proof can be: a command that runs here on the real thing, one that runs here against a stand-in for an outside
\* service, one that waits for a service, or nothing.
Proofs == {"runs", "stands-in", "waits", "none"}

VARIABLES proof, committed, working, log, running, steps
vars == <<proof, committed, working, log, running, steps>>

Bug(b) == b \in Bugs

\* What the proof comes to on some code. A command that runs no test still exits 0: that is `empty`, never `passed`.
Outcome(c) == CASE c = "right" -> "passed"
                [] c = "hollow" -> IF Bug("EmptyPasses") THEN "passed" ELSE "empty"
                [] OTHER -> "failed"

\* The code a run is filed under: the folder as it stands, or (KeyByCommit) the last commit.
Key == IF Bug("KeyByCommit") THEN committed ELSE working

\* The newest run that counts for the code as it is now, or none. TrustLatest takes the newest run of any code.
Counts == {i \in 1..Len(log) : Bug("TrustLatest") \/ log[i].code = Key}
Newest == IF Counts = {} THEN "none" ELSE log[CHOOSE i \in Counts : \A j \in Counts : j <= i].ended

\* The rule, as `requirementState` in packages/daedalus/src/kinds.ts writes it.
State == CASE working = "absent" -> "not-built"
           [] proof = "none" -> "built"
           [] proof = "waits" -> "waiting"
           [] Newest = "failed" -> "failing"
           [] Newest = "passed" -> IF proof = "stands-in" /\ ~Bug("StandInPasses") THEN "stand-in" ELSE "passing"
           [] Newest = "empty" -> "built"
           [] OTHER -> IF Len(log) > 0 THEN "stale" ELSE "built"

Init == /\ proof \in Proofs
        /\ committed \in Codes /\ working = committed
        /\ log = <<>> /\ running = "no" /\ steps = 0

Step == steps < MaxSteps /\ steps' = steps + 1

Edit(c) == /\ Step /\ c # working /\ working' = c
           /\ UNCHANGED <<proof, committed, log, running>>
Commit == /\ Step /\ committed # working /\ committed' = working
          /\ UNCHANGED <<proof, working, log, running>>
\* A run starts on the code as it stands, and `running` holds that code.
Start == /\ Step /\ proof \in {"runs", "stands-in"} /\ running = "no" /\ working # "absent"
         /\ running' = working
         /\ UNCHANGED <<proof, committed, working, log>>
\* It ends. What it says is about the code it started on. If the folder moved meanwhile, nothing is recorded, unless
\* RecordAnyway files it under the code of the moment it ended.
Finish == /\ Step /\ running # "no" /\ running' = "no"
          /\ log' = IF running = working \/ Bug("RecordAnyway")
                    THEN Append(log, [code |-> Key, ended |-> Outcome(running)]) ELSE log
          /\ UNCHANGED <<proof, committed, working>>
\* It is cut off: the machine stops, or its time is up. Nothing is recorded.
Die == /\ Step /\ running # "no" /\ running' = "no"
       /\ UNCHANGED <<proof, committed, working, log>>

Next == \/ \E c \in Codes : Edit(c)
        \/ Commit \/ Start \/ Finish \/ Die
        \/ (steps = MaxSteps /\ UNCHANGED vars)

Spec == Init /\ [][Next]_vars

TypeOK == /\ proof \in Proofs /\ committed \in Codes /\ working \in Codes
          /\ running \in Codes \cup {"no"}
          /\ \A i \in 1..Len(log) : log[i].code \in Codes /\ log[i].ended \in {"passed", "failed", "empty"}

\* Passing is said only of code its proof passes on, and only of a proof that met the real thing.
PassingIsTrue == State = "passing" => working = "right" /\ proof = "runs"
\* Failing is said only of code its proof fails on.
FailingIsTrue == State = "failing" => working = "wrong"
\* Once the code as it is now has a run, the state says what that run said: restored code needs no new run.
RunCounts == (proof = "runs" /\ working \in {"right", "wrong"} /\ \E i \in 1..Len(log) : log[i].code = working)
             => State = (IF working = "right" THEN "passing" ELSE "failing")
\* A proof nobody can run yet never reads as passing or failing.
WaitingIsSaid == (proof = "waits" /\ working # "absent") => State = "waiting"
====
