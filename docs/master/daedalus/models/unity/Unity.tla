---- MODULE Unity ----
\* How a system's unity is read off the graph (never declared). Two parts p1, p2 and the facts the graph holds:
\*   whole    a node contains both parts
\*   reads    the parts a derived node (a computed output, check or query) reads; reading both = an emergent node
\*   own      the parts that are wholes themselves (each has its own emergent node)
\*   coupled  a part's own derivations read the other part (no operational independence)
\*   oneOwner one person or role owns both parts (no managerial independence)
\*   purpose  a shared purpose node exists;  central  it has authority over the parts;  uses  the parts use each other
\* Declared = TRUE models today's habit: a person writes the unity down and updates it only when they remember.
\* goal  the one thing a person may declare: a signed goal saying what the system should become (Purpose aspect).
\*       It never feeds the description; the gap between goal and graph is work on the roadmap.
EXTENDS FiniteSets
CONSTANTS Declared, GoalWrites
Parts == {"p1", "p2"}
Classes == {"fragments", "aggregate", "integral", "sos-directed", "sos-acknowledged", "sos-collaborative", "sos-virtual"}
VARIABLES whole, reads, own, coupled, oneOwner, purpose, central, uses, written, goal
facts == <<whole, reads, own, coupled, oneOwner, purpose, central, uses>>
vars == <<facts, written, goal>>

\* The classes, each a predicate over the facts. Exactly one must hold in every state.
Emergent == reads = Parts
SoS == whole /\ Emergent /\ own = Parts /\ ~coupled /\ ~oneOwner
Is(c) == CASE c = "fragments" -> ~whole
          [] c = "aggregate" -> whole /\ ~Emergent
          [] c = "integral" -> whole /\ Emergent /\ ~SoS
          [] c = "sos-directed" -> SoS /\ purpose /\ central
          [] c = "sos-acknowledged" -> SoS /\ purpose /\ ~central
          [] c = "sos-collaborative" -> SoS /\ ~purpose /\ uses
          [] c = "sos-virtual" -> SoS /\ ~purpose /\ ~uses
Derived == CHOOSE c \in Classes : Is(c)

Init == whole = FALSE /\ reads = {} /\ own = {} /\ coupled = FALSE /\ oneOwner = TRUE
        /\ purpose = FALSE /\ central = FALSE /\ uses = FALSE /\ written = "fragments" /\ goal = "none"

\* The graph changes: any one fact flips. With Declared, the written unity may or may not follow.
Follow == IF Declared THEN (written' = written \/ written' = Derived') ELSE written' = Derived'
Flip(v) == v' = ~v
Change == \/ (Flip(whole) /\ UNCHANGED <<reads, own, coupled, oneOwner, purpose, central, uses>>)
          \/ (\E p \in Parts : reads' = (IF p \in reads THEN reads \ {p} ELSE reads \cup {p})) /\ UNCHANGED <<whole, own, coupled, oneOwner, purpose, central, uses>>
          \/ (\E p \in Parts : own' = (IF p \in own THEN own \ {p} ELSE own \cup {p})) /\ UNCHANGED <<whole, reads, coupled, oneOwner, purpose, central, uses>>
          \/ (Flip(coupled) /\ UNCHANGED <<whole, reads, own, oneOwner, purpose, central, uses>>)
          \/ (Flip(oneOwner) /\ UNCHANGED <<whole, reads, own, coupled, purpose, central, uses>>)
          \/ (Flip(purpose) /\ UNCHANGED <<whole, reads, own, coupled, oneOwner, central, uses>>)
          \/ (Flip(central) /\ UNCHANGED <<whole, reads, own, coupled, oneOwner, purpose, uses>>)
          \/ (Flip(uses) /\ UNCHANGED <<whole, reads, own, coupled, oneOwner, purpose, central>>)
SignGoal == \E c \in Classes \cup {"none"} :
              /\ goal' = c
              /\ IF GoalWrites /\ c # "none" THEN written' = c ELSE written' = written
              /\ UNCHANGED facts
Next == (Change /\ Follow /\ UNCHANGED goal) \/ SignGoal
Spec == Init /\ [][Next]_vars

\* Exactly one class holds: the classification is total and the classes never overlap.
ExactlyOne == Cardinality({c \in Classes : Is(c)}) = 1
\* What the description shows is what the graph says.
Truthful == written = Derived
\* A goal the graph does not meet is a gap: work on the roadmap, never part of the description.
Gap == goal # "none" /\ goal # Derived
====
