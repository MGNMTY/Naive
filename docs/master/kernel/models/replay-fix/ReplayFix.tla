---- MODULE ReplayFix ----
\* Two ways a release can change the past, and the two fixes.
\* One node opens with a deadline. Release 2 changes the deadline rule (LIMIT) and/or the fold (WEIGHT).
\* Each shipped change is one of: rule only, fold only, both, or neither (a refactor).
\* RECORD: the line that starts the deadline records its date. FALSE = today: replay recomputes it.
\* GATE: a release replays recorded histories under old and new code; a difference needs a new version,
\*       which keeps the old fold for old lines. FALSE = today: it ships unseen.
\* EVERY: the gate replays every recorded history; FALSE = it replays only the first one.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS RECORD, GATE, EVERY
Nodes == {1, 2}
Max == 4
VARIABLES now, code, log, seen, versioned, refused
vars == <<now, code, log, seen, versioned, refused>>
Codes == [limit : {1, 3}, weight : {1, 2}]
Old == [limit |-> 1, weight |-> 1]

Limit(c, l) == IF RECORD THEN l.due ELSE l.at + c.limit
\* the fold used for a line: a versioned release keeps the old one for lines written before it
Weight(c, l) == IF versioned THEN l.weight ELSE c.weight
StateAt(c, w, n, t) ==
  IF log[n] = <<>> THEN [s |-> "none", v |-> 0]
  ELSE LET l == log[n][1] IN [s |-> IF Limit(c, l) <= t THEN "closed" ELSE "open", v |-> l.x * w]
Now(n) == IF log[n] = <<>> THEN [s |-> "none", v |-> 0]
          ELSE StateAt(code, Weight(code, log[n][1]), n, now)

Init == now = 0 /\ code = Old /\ log = [n \in Nodes |-> <<>>] /\ versioned = FALSE /\ refused = FALSE
        /\ seen = [n \in Nodes |-> [s |-> "none", v |-> 0]]
\* x = 0 is a history the fold change does not show on, which is why every history must be replayed
Open(n, x) == /\ log[n] = <<>>
              /\ log' = [log EXCEPT ![n] = <<[at |-> now, due |-> now + code.limit, x |-> x, weight |-> code.weight]>>]
              /\ seen' = [seen EXCEPT ![n] = [s |-> "open", v |-> x * code.weight]]
              /\ UNCHANGED <<now, code, versioned, refused>>
Tick == /\ now < Max /\ now' = now + 1
        /\ seen' = [n \in Nodes |-> IF log[n] = <<>> THEN seen[n]
                     ELSE StateAt(code, Weight(code, log[n][1]), n, now + 1)]
        /\ UNCHANGED <<code, log, versioned, refused>>
Checked == IF EVERY THEN Nodes ELSE {1}
Differs(c) == \E n \in Checked : \E t \in 0..now : StateAt(c, c.weight, n, t) # StateAt(code, code.weight, n, t)
Release(c) == /\ code = Old /\ c # Old /\ ~refused
              /\ IF GATE /\ Differs(c)
                 THEN \/ refused' = TRUE /\ UNCHANGED <<code, versioned>>
                      \/ versioned' = TRUE /\ code' = c /\ UNCHANGED refused
                 ELSE code' = c /\ UNCHANGED <<versioned, refused>>
              /\ UNCHANGED <<now, log, seen>>
Next == Tick \/ (\E n \in Nodes, x \in {0, 1} : Open(n, x)) \/ (\E c \in Codes : Release(c)) \/ UNCHANGED vars
Spec == Init /\ [][Next]_vars
\* What a node was read as stays what replay says it was.
PastHolds == \A n \in Nodes : Now(n) = seen[n]
\* Closed never reopens because of a release.
ClosedStays == \A n \in Nodes : seen[n].s = "closed" => Now(n).s = "closed"
====
