---- MODULE SameThing ----
\* Nodes that turn out to be one thing. A person joins two, naming which is kept, and may part them again. Between the
\* moment they read both and the moment the join lands, anything else may land. Every node may have one piece of work
\* under way and one deadline that would start work outside.
\* Each constant leaves one rule out.
EXTENDS Naturals, FiniteSets
CONSTANTS Nodes, MaxVer,
          FREE,     \* TRUE: the door looks at both ends as the join lands. The other is in no join, and the kept one is read as itself
          SEEN,     \* TRUE: the join names the version of both nodes that the person read
          IDLE,     \* TRUE: no join while the other has work under way
          QUIET,    \* TRUE: whoever parts them says, of each deadline that passed while joined, whether its work starts
          TOGETHER, \* TRUE: an erasure of either erases both
          WHOLE     \* TRUE: no join with a node that was erased before
VARIABLES ver, joined, asked, parting, unseen, work, due, gone
vars == <<ver, joined, asked, parting, unseen, work, due, gone>>
Pairs == {p \in Nodes \X Nodes : p[1] # p[2]}   \* <<kept, other>>
Others == {p[2] : p \in joined}
Kepts == {p[1] : p \in joined}
\* The node to read for one, and every node that is read as it.
As(n) == IF \E p \in joined : p[2] = n THEN (CHOOSE p \in joined : p[2] = n)[1] ELSE n
With(n) == {m \in Nodes : As(m) = As(n)}
Free(p) == p[2] \notin Others \cup Kepts /\ p[1] \notin Others

Init == /\ ver = [n \in Nodes |-> 0] /\ joined = {} /\ asked = {} /\ unseen = {}
        /\ work = [n \in Nodes |-> "none"] /\ due = [n \in Nodes |-> "waits"] /\ parting = {} /\ gone = {}
Moves(n) == ver[n] < MaxVer /\ ver' = [ver EXCEPT ![n] = @ + 1]

\* An act on a node that is read as another is refused, so only a node that is not one moves.
Write(n) == n \notin Others /\ n \notin gone /\ Moves(n) /\ UNCHANGED <<joined, asked, parting, unseen, work, due, gone>>
StartWork(n) == n \notin Others /\ n \notin gone /\ work[n] = "none" /\ Moves(n) /\ work' = [work EXCEPT ![n] = "under way"] /\ UNCHANGED <<joined, asked, parting, unseen, due, gone>>
EndWork(n) == work[n] = "under way" /\ work' = [work EXCEPT ![n] = "ended"] /\ UNCHANGED <<ver, joined, asked, parting, unseen, due, gone>>
\* Time passes for every node. It moves the node, and starts its work only when the node is read as itself.
Passes(n) == /\ due[n] = "waits" /\ Moves(n) /\ due' = [due EXCEPT ![n] = IF n \in Others THEN "passed while joined" ELSE "started"]
             /\ UNCHANGED <<joined, asked, parting, unseen, work, gone>>

\* A person reads both and signs. Two people may do so at once, about the same nodes.
Ask(p) == /\ Cardinality(asked) < 2 /\ Free(p)
          /\ asked' = asked \cup {[pair |-> p, kept |-> ver[p[1]], other |-> ver[p[2]]]}
          /\ UNCHANGED <<ver, joined, parting, unseen, work, due, gone>>
Stale(a) == a.kept # ver[a.pair[1]] \/ a.other # ver[a.pair[2]]
Allowed(a) == /\ FREE => Free(a.pair)
              /\ SEEN => ~Stale(a)
              /\ IDLE => work[a.pair[2]] # "under way"
              /\ WHOLE => {a.pair[1], a.pair[2]} \cap gone = {}
Lands(a) == /\ asked' = asked \ {a}
            /\ IF Allowed(a) THEN joined' = joined \cup {a.pair} /\ unseen' = (IF Stale(a) THEN unseen \cup {a.pair} ELSE unseen)
               ELSE UNCHANGED <<joined, unseen>>
            /\ UNCHANGED <<ver, parting, work, due, gone>>
\* Whoever parts them signs what they read of the other's deadline: that it has not passed, that its work starts, or that it is left.
AskPart(p, says) == /\ p \in joined /\ parting = {} /\ (says = "not passed" <=> due[p[2]] # "passed while joined")
                    /\ parting' = {[pair |-> p, says |-> says]} /\ UNCHANGED <<ver, joined, asked, unseen, work, due, gone>>
Parts(a) == LET n == a.pair[2]  passed == due[n] = "passed while joined"  unsaid == passed /\ a.says = "not passed" IN
  /\ parting' = {}
  /\ IF a.pair \notin joined \/ (QUIET /\ unsaid) THEN UNCHANGED <<joined, unseen, due>>
     ELSE /\ joined' = joined \ {a.pair} /\ unseen' = unseen \ {a.pair}
          /\ due' = IF passed THEN [due EXCEPT ![n] = IF unsaid THEN "started by parting" ELSE a.says] ELSE due
  /\ UNCHANGED <<ver, asked, work, gone>>
Erase(n) == n \notin gone /\ gone' = gone \cup (IF TOGETHER THEN With(n) ELSE {n}) /\ UNCHANGED <<ver, joined, asked, parting, unseen, work, due>>
Next == \/ \E n \in Nodes : Write(n) \/ StartWork(n) \/ EndWork(n) \/ Passes(n) \/ Erase(n)
        \/ \E p \in Pairs : Ask(p) \/ \E says \in {"not passed", "started", "left"} : AskPart(p, says)
        \/ (\E a \in asked : Lands(a)) \/ (\E a \in parting : Parts(a))
Spec == Init /\ [][Next]_vars

\* No node that is read as another is kept in a third's place, or read as two. So one step always finds what to read.
OneStep == Others \cap Kepts = {} /\ \A p, q \in joined : p[2] = q[2] => p = q
\* Whoever joined two nodes had read both as they stood.
Known == unseen = {}
\* No work is under way on a node nobody reads.
NoneUnderWay == \A p \in joined : work[p[2]] # "under way"
\* Parting starts nothing outside by itself.
NoBurst == \A n \in Nodes : due[n] # "started by parting"
\* One person's data is there on both or on neither.
ErasedOnBoth == \A p \in joined : p[1] \in gone <=> p[2] \in gone
====
