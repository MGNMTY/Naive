---- MODULE HealthRun ----
\* The build kit's health run (EE-359): on a schedule it re-runs every check on main, runs each on its known-good and known-bad cases,
\* and keeps one open issue per check that did not fire. A person may fix a check between runs.
EXTENDS Naturals, FiniteSets

CONSTANTS Checks, MaxRuns, Baseline, Says, Dedupe

Natures == {"sound", "silent", "broken", "crash"}
\* sound: passes on main, fails on its known-bad case with the finding it names.
\* silent: passes on main and on its seed.  broken: fails on main and on its seed.
\* crash: passes on main, exits non-zero on its seed without the finding (a stack trace, a missing module).

VARIABLES nature, phase, todo, flagged, issues, runs

vars == <<nature, phase, todo, flagged, issues, runs>>

MainPasses(c) == nature[c] # "broken"
SeedExitsNonZero(c) == nature[c] # "silent"
SeedNamesFinding(c) == nature[c] \in {"sound", "broken"}

\* What the program counts as fired, by the rules the config switches on.
Fired(c) ==
  /\ (Baseline => MainPasses(c))
  /\ SeedExitsNonZero(c)
  /\ (Says => SeedNamesFinding(c))

Init ==
  /\ nature \in [Checks -> Natures]
  /\ phase = "idle"
  /\ todo = {}
  /\ flagged = [c \in Checks |-> FALSE]
  /\ issues = [c \in Checks |-> 0]
  /\ runs = 0

TheScheduleFires ==
  /\ phase = "idle" /\ runs < MaxRuns
  /\ phase' = "running" /\ todo' = Checks /\ runs' = runs + 1
  /\ UNCHANGED <<nature, flagged, issues>>

ACheckIsRun ==
  /\ phase = "running"
  /\ \E c \in todo:
       /\ flagged' = [flagged EXCEPT ![c] = ~Fired(c)]
       /\ todo' = todo \ {c}
  /\ UNCHANGED <<nature, phase, issues, runs>>

TheReportIsFiled ==
  /\ phase = "running" /\ todo = {}
  /\ issues' = [c \in Checks |->
        IF flagged[c]
        THEN (IF Dedupe /\ issues[c] > 0 THEN issues[c] ELSE issues[c] + 1)
        ELSE 0]
  /\ phase' = "idle"
  /\ UNCHANGED <<nature, todo, flagged, runs>>

APersonFixesACheck ==
  /\ phase = "idle"
  /\ \E c \in Checks: nature[c] # "sound" /\ nature' = [nature EXCEPT ![c] = "sound"]
  /\ UNCHANGED <<phase, todo, flagged, issues, runs>>

Done == phase = "idle" /\ runs = MaxRuns /\ UNCHANGED vars

Next == TheScheduleFires \/ ACheckIsRun \/ TheReportIsFiled \/ APersonFixesACheck \/ Done

Spec == Init /\ [][Next]_vars

TypeOK ==
  /\ nature \in [Checks -> Natures]
  /\ issues \in [Checks -> 0..MaxRuns]

\* No check carries two open issues.
OneIssue == \A c \in Checks: issues[c] <= 1

\* A check the run counts as healthy really fires.
NoFalseHealth == \A c \in Checks: (phase = "idle" /\ runs > 0 /\ ~flagged[c]) => nature[c] = "sound"
====
