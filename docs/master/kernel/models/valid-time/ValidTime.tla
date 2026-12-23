---- MODULE ValidTime ----
\* A node's state as of a valid time. Lines arrive in record order, each with the valid time its actor states, which
\* can be earlier than the line before it: a webhook out of order, or a correction. The door admits each line against
\* the state the node is in, so the lines are legal in record order. A read as of valid time t folds only the lines
\* that hold by t, and leaving out a line in the middle can leave a move with no row.
\* MODE "design": a move holds from the later of its stated time and the move before it; a correction, which moves no
\*   state, holds from its stated time and folds data only.
\* MODE "stated": every line holds from its stated time.
\* MODE "all": every line, corrections too, holds from the later of its stated time and the line before it.
EXTENDS Naturals, Sequences
CONSTANTS MODE
VARIABLES log
T == 0..2
Moves == {"open", "close", "reopen"}
\* the table: from none open, from open close, from closed reopen
To(s, k) == CASE k = "open" /\ s = "none" -> "open"
              [] k = "close" /\ s = "open" -> "closed"
              [] k = "reopen" /\ s = "closed" -> "open"
              [] k = "amend" /\ s # "none" -> s
              [] OTHER -> "illegal"
MaxOf(S) == CHOOSE x \in S : \A y \in S : y <= x
Holds(i) ==
  CASE MODE = "stated" -> log[i].valid
    [] MODE = "design" -> IF log[i].kind = "amend" THEN log[i].valid
                          ELSE MaxOf({log[j].valid : j \in {j \in 1..i : log[j].kind \in Moves}})
    [] MODE = "all" -> MaxOf({log[j].valid : j \in 1..i})
\* a correction folds data only, so it needs no row
RECURSIVE Fold(_, _, _)
Fold(i, s, t) == IF i > Len(log) THEN s
                 ELSE IF Holds(i) > t \/ log[i].kind = "amend" THEN Fold(i + 1, s, t)
                 ELSE Fold(i + 1, IF s = "illegal" THEN s ELSE To(s, log[i].kind), t)
Now == Fold(1, "none", 2)
Init == log = <<>>
Admit(k, v) == /\ Len(log) < 4 /\ To(Now, k) # "illegal" /\ Now # "illegal"
               /\ log' = Append(log, [kind |-> k, valid |-> v])
Next == (\E k \in Moves \cup {"amend"}, v \in T : Admit(k, v)) \/ UNCHANGED log
\* Every read as of a valid time meets only moves the table has.
EveryReadLegal == \A t \in T : Fold(1, "none", t) # "illegal"
\* A correction shows in every read from the time its actor states.
CorrectionShows == \A i \in 1..Len(log) : log[i].kind = "amend" => Holds(i) <= log[i].valid
====
