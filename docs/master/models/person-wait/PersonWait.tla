---- MODULE PersonWait ----
\* R1: every wait on a person is a person step (B15 8.5).
\* One wait: a card, a held draft, a proposal or a person step, waiting on the role's holder.
\* The DurableClock fires at three deadlines: reminder (1), delegate (2), level 0 (3).
EXTENDS Naturals
CONSTANTS DeadlinesOn, HasDelegate, ModelFallback, Latch
VARIABLES t, lvl, done, by, answers
vars == <<t, lvl, done, by, answers>>

Max == 4
People == {"holder", "delegate", "founder"}

\* Where the wait stands after the clock reaches time n.
Escalate(l, n) ==
  IF ~DeadlinesOn THEN l
  ELSE IF n = 1 /\ l = "waiting" THEN "reminded"
  ELSE IF n = 2 THEN (IF HasDelegate THEN "delegated" ELSE "level0")
  ELSE IF n >= 3 THEN "level0"
  ELSE l

Init == /\ t = 0 /\ lvl = "waiting" /\ done = FALSE
        /\ by = "none" /\ answers = 0

\* The DurableClock fires; the deadline race moves the wait up one step.
ClockFires == /\ t < Max /\ ~done
              /\ t' = t + 1
              /\ lvl' = Escalate(lvl, t + 1)
              /\ UNCHANGED <<done, by, answers>>

\* Who may answer at each step of the escalation. The holder keeps the role throughout.
May(who) == \/ who = "holder"
            \/ who = "delegate" /\ HasDelegate /\ lvl \in {"delegated", "level0"}
            \/ who = "founder" /\ lvl = "level0"
            \/ who = "model" /\ ModelFallback /\ t = Max

\* A signed act through the door answers the wait. With the latch, the first answer closes it
\* and a later one is recorded and refused.
Answers(who) == /\ May(who)
                /\ (Latch => ~done)
                /\ done' = TRUE
                /\ by' = who
                /\ answers' = IF answers < 2 THEN answers + 1 ELSE answers
                /\ UNCHANGED <<t, lvl>>

Done == /\ done /\ UNCHANGED vars

Next == \/ ClockFires
        \/ \E who \in People \cup {"model"} : Answers(who)
        \/ Done
Spec == Init /\ [][Next]_vars

\* Only a person answers a person's wait.
OnlyPeopleAnswer == by \in People \cup {"none"}
\* One wait takes one answer.
AnsweredOnce == answers <= 1
\* Past the last deadline an open wait sits at level 0, which always has a holder.
NeverStuck == (~done /\ t >= 3) => lvl = "level0"
====
