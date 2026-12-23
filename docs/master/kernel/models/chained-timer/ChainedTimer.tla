---- MODULE ChainedTimer ----
\* A deadline that a deadline starts. A node opens with a limit, and its line records that date. When the limit
\* passes, the node is overdue and a grace period starts. That move is a virtual event of replay, so no line records
\* the grace date: replay works it out from the kind's rule each time.
\* A release may change the grace rule. The release check replays the history under old and new code. Where they
\* differ, the release is refused, or ships with a new table version that keeps the old rule for this line.
\* PENDING = TRUE: the check compares the state and every date the state waits on. FALSE: the state alone.
EXTENDS Naturals
CONSTANTS PENDING
VARIABLES now, code, kept, shown, releases
vars == <<now, code, kept, shown, releases>>
Limit == 1
Max == 5
Graces == {1, 2, 3}
\* the rule this line's node is read with: the one its table version kept, or the code's
Rule(c) == IF kept # 0 THEN kept ELSE c
Due(c) == Limit + Rule(c)
StateAt(c, t) == IF t < Limit THEN "open" ELSE IF t < Due(c) THEN "overdue" ELSE "expired"
Waits(c, t) == IF t < Limit THEN Limit ELSE Due(c)
Init == now = 0 /\ code = 2 /\ kept = 0 /\ shown = 0 /\ releases = 0
\* the grace date is shown the moment the node is overdue: a person plans by it, and the host sets its alarm
Tick == /\ now < Max /\ now' = now + 1
        /\ shown' = (IF shown = 0 /\ now + 1 >= Limit THEN Due(code) ELSE shown)
        /\ UNCHANGED <<code, kept, releases>>
Differs(c) == \E t \in 0..now : StateAt(c, t) # StateAt(code, t) \/ (PENDING /\ Waits(c, t) # Waits(code, t))
Release(c) == /\ c # code /\ releases < 2 /\ releases' = releases + 1
              /\ IF Differs(c)
                 THEN \/ UNCHANGED <<code, kept>>                                  \* refused
                      \/ kept' = Rule(code) /\ code' = c                           \* ships with a new version
                 ELSE code' = c /\ UNCHANGED kept
              /\ UNCHANGED <<now, shown>>
Next == Tick \/ (\E c \in Graces : Release(c)) \/ UNCHANGED vars
\* A grace period that has started keeps its date.
StartedStays == shown # 0 => Due(code) = shown
====
