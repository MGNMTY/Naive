---- MODULE Engagement ----
\* One engagement with one counterpart: rounds (meetings) retried on typed reasons.
EXTENDS Naturals
CONSTANTS Durable, WaitForFactors, StopOnDecline, Spacing, MaxAttempts

VARIABLES phase, attempts, since, asked, known, met, goalsSet, badStart, startedBy, declined
vars == <<phase, attempts, since, asked, known, met, goalsSet, badStart, startedBy, declined>>

Init == /\ phase = "idle" /\ attempts = 0 /\ since = Spacing /\ asked = FALSE /\ known = FALSE
        /\ met = FALSE /\ goalsSet = FALSE /\ badStart = FALSE /\ startedBy = "-" /\ declined = FALSE

\* A person sets the round's goals before it opens.
SetGoals == /\ phase \in {"idle","waiting"} /\ ~goalsSet /\ goalsSet' = TRUE
            /\ UNCHANGED <<phase, attempts, since, asked, known, met, badStart, startedBy, declined>>
Ready == since >= Spacing /\ (WaitForFactors /\ known => met)
\* Only a person opens a round (contacts the counterpart).
Start(who) == /\ phase \in {"idle","waiting"} /\ goalsSet /\ Ready /\ attempts < MaxAttempts
              /\ who = "person"
              /\ phase' = "open" /\ attempts' = attempts + 1 /\ startedBy' = who
              /\ badStart' = (badStart \/ (asked /\ ~met))
              /\ UNCHANGED <<since, asked, known, met, goalsSet, declined>>
\* Outcomes of a round, observed from the meeting's evidence.
AllMet == /\ phase = "open" /\ phase' = "done" /\ UNCHANGED <<attempts, since, asked, known, met, goalsSet, badStart, startedBy, declined>>
GoalsUnmet == /\ phase = "open" /\ phase' = "waiting" /\ asked' = TRUE /\ known' = TRUE /\ met' = FALSE
              /\ since' = 0 /\ goalsSet' = FALSE /\ UNCHANGED <<attempts, badStart, startedBy, declined>>
NoReply == /\ phase = "open" /\ phase' = "waiting" /\ since' = 0 /\ goalsSet' = FALSE
           /\ UNCHANGED <<attempts, asked, known, met, badStart, startedBy, declined>>
Declined == /\ phase = "open" /\ phase' = (IF StopOnDecline THEN "stopped" ELSE "waiting") /\ declined' = TRUE
            /\ since' = 0 /\ goalsSet' = FALSE /\ UNCHANGED <<attempts, asked, known, met, badStart, startedBy>>
\* Other functions meet the factors the counterpart asked for.
MeetFactors == /\ asked /\ ~met /\ met' = TRUE /\ UNCHANGED <<phase, attempts, since, asked, known, goalsSet, badStart, startedBy, declined>>
Tick == /\ phase = "waiting" /\ since < Spacing /\ since' = since + 1
        /\ UNCHANGED <<phase, attempts, asked, known, met, goalsSet, badStart, startedBy, declined>>
\* A crash: a durable run keeps what it knew; an in-memory retry forgets.
Crash == /\ phase = "waiting" /\ known' = (Durable /\ known)
         /\ UNCHANGED <<phase, attempts, since, asked, met, goalsSet, badStart, startedBy, declined>>
\* Only a person ends an engagement early.
Stop == /\ phase \in {"idle","waiting"} /\ phase' = "stopped"
        /\ UNCHANGED <<attempts, since, asked, known, met, goalsSet, badStart, startedBy, declined>>
Halt == /\ (phase \in {"done","stopped"} \/ attempts = MaxAttempts) /\ UNCHANGED vars

Next == SetGoals \/ Start("person") \/ Start("agent") \/ AllMet \/ GoalsUnmet \/ NoReply \/ Declined
        \/ MeetFactors \/ Tick \/ Crash \/ Stop \/ Halt
Spec == Init /\ [][Next]_vars

OnlyPersonOpens == phase = "open" => startedBy = "person"
NoStartBeforeFactors == ~badStart
NoStartAfterDecline == ~(declined /\ phase = "open")
OpenHadGoals == [][phase' = "open" /\ phase # "open" => goalsSet]_vars
NoRetryAfterDecline == [][phase = "stopped" => phase' = "stopped"]_vars
====
