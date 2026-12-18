---- MODULE RunVersion ----
\* Gap 1: a run is pinned to the program version it started on.
\* Version 2 drops step 2 (a person step a run can be waiting at).
EXTENDS Naturals, FiniteSets
CONSTANTS Runs, PinOn, RetireGuardOn
VARIABLES latest, loaded, pin, at, status
vars == <<latest, loaded, pin, at, status>>

Steps(v) == IF v = 1 THEN {1, 2, 3} ELSE {1, 3}
Next(v, s) == IF v = 1 THEN s + 1 ELSE (IF s = 1 THEN 3 ELSE 4)
Ver(r) == IF PinOn THEN pin[r] ELSE latest
Live(r) == status[r] \in {"running", "waiting"}

Init == /\ latest = 1 /\ loaded = {1}
        /\ pin = [r \in Runs |-> 0] /\ at = [r \in Runs |-> 0]
        /\ status = [r \in Runs |-> "idle"]

Start(r) == /\ status[r] = "idle"
            /\ pin' = [pin EXCEPT ![r] = latest]
            /\ at' = [at EXCEPT ![r] = 1]
            /\ status' = [status EXCEPT ![r] = "running"]
            /\ UNCHANGED <<latest, loaded>>

\* step 2 is a person step: the run waits there
Advance(r) == /\ status[r] = "running"
              /\ LET n == Next(Ver(r), at[r]) IN
                 /\ at' = [at EXCEPT ![r] = n]
                 /\ status' = [status EXCEPT ![r] =
                       (IF n = 4 THEN "done" ELSE IF n = 2 THEN "waiting" ELSE "running")]
              /\ UNCHANGED <<latest, loaded, pin>>

PersonActs(r) == /\ status[r] = "waiting"
                 /\ status' = [status EXCEPT ![r] = "running"]
                 /\ UNCHANGED <<latest, loaded, pin, at>>

Publish == /\ latest = 1
           /\ latest' = 2
           /\ loaded' = loaded \cup {2}
           /\ UNCHANGED <<pin, at, status>>

Retire(v) == /\ v \in loaded /\ v # latest
             /\ (RetireGuardOn => \A r \in Runs : ~(Live(r) /\ pin[r] = v))
             /\ loaded' = loaded \ {v}
             /\ UNCHANGED <<latest, pin, at, status>>

Done == /\ \A r \in Runs : status[r] = "done"
        /\ UNCHANGED vars

Next_ == \/ \E r \in Runs : Start(r) \/ Advance(r) \/ PersonActs(r)
         \/ Publish \/ \E v \in {1, 2} : Retire(v) \/ Done
Spec == Init /\ [][Next_]_vars

\* A live run's step exists in the version it runs, and that version is loaded.
RunStepExists == \A r \in Runs : Live(r) => (at[r] \in Steps(Ver(r)) /\ Ver(r) \in loaded)
====
